import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

import { cloudflare } from "@cloudflare/vite-plugin";

function staticLivePlugin(): Plugin {
  const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
  const body = JSON.stringify({ status: "ok", version });
  return {
    name: "static-live",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
        if (pathname === "/api/live") {
          res.statusCode = 301;
          res.setHeader("Location", "/live.json");
          res.end();
          return;
        }
        if (pathname !== "/live.json") return next();
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("X-Robots-Tag", "noindex");
        res.end(req.method === "HEAD" ? undefined : body);
      });
    },
    generateBundle() {
      if (this.environment.name !== "client") return;
      this.emitFile({ type: "asset", fileName: "live.json", source: body });
    },
  };
}

export default defineConfig({
  plugins: [staticLivePlugin(), cloudflare()],
  server: { host: true, port: 5177 },
  preview: { host: true, port: 4177 },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/three/build/three.core.js")) return "three-core";
          if (id.includes("/three/build/three.module.js")) return "three-renderer";
          if (id.includes("/three/examples/")) return "three-addons";
        },
      },
    },
  },
});
