import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "..");
const pkg = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8")) as {
  version: string;
};

describe("static /live.json health contract and /api/live 301 retirement", () => {
  test("public/_headers configures required headers for /live.json", () => {
    const headers = readFileSync(path.join(repoRoot, "public/_headers"), "utf8");
    const liveBlock = headers.match(/^\/live\.json\n((?:[ \t]+.+\n?)*)/m);
    expect(liveBlock).not.toBeNull();
    const block = liveBlock?.[1] ?? "";
    expect(block).toContain("Content-Type: application/json; charset=utf-8");
    expect(block).toContain("Cache-Control: no-store");
    expect(block).toContain("X-Robots-Tag: noindex");
  });

  test("public/_redirects permanently redirects /api/live to /live.json", () => {
    const redirects = readFileSync(path.join(repoRoot, "public/_redirects"), "utf8");
    expect(redirects).toMatch(/^\/api\/live\s+\/live\.json\s+301$/m);
  });

  test("cloudflare.config.ts serves pure static assets with no Worker shim", async () => {
    const mod = (await import(path.join(repoRoot, "cloudflare.config.ts"))) as {
      default: {
        worker: {
          entrypoint?: string;
          assets?: {
            runWorkerFirst?: boolean | string[];
          };
        };
      };
    };
    expect(mod.default.worker.entrypoint).toBeUndefined();
    expect(mod.default.worker.assets?.runWorkerFirst).toBeUndefined();
    expect(existsSync(path.join(repoRoot, "worker.js"))).toBe(false);
  });

  test("build output contains valid live.json, _headers, and /api/live 301 _redirects without legacy /api/live asset", () => {
    const assetsDir = path.join(repoRoot, ".cloudflare/output/v1/workers/default/assets");
    if (!existsSync(assetsDir)) return;
    const rawLive = readFileSync(path.join(assetsDir, "live.json"), "utf8");
    expect(Buffer.byteLength(rawLive, "utf8")).toBeLessThanOrEqual(4096);
    expect(rawLive).toBe(JSON.stringify({ status: "ok", version: pkg.version }));
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(existsSync(path.join(assetsDir, "api/live"))).toBe(false);
    expect(existsSync(path.join(assetsDir, "api/live.json"))).toBe(false);

    const headers = readFileSync(path.join(assetsDir, "_headers"), "utf8");
    const liveBlock = headers.match(/^\/live\.json\n((?:[ \t]+.+\n?)*)/m);
    expect(liveBlock).not.toBeNull();
    const block = liveBlock?.[1] ?? "";
    expect(block).toContain("Content-Type: application/json; charset=utf-8");
    expect(block).toContain("Cache-Control: no-store");
    expect(block).toContain("X-Robots-Tag: noindex");

    const redirects = readFileSync(path.join(assetsDir, "_redirects"), "utf8");
    expect(redirects).toMatch(/^\/api\/live\s+\/live\.json\s+301$/m);
  });
});
