# Changelog

## v1.0.10 - 2026-12-28

- Retire legacy `/api/live` shim Worker (`worker.js`), `runWorkerFirst`, and static `api/live.json`; `/api/live` now returns HTTP `301` to `/live.json` via `public/_redirects` at Cloudflare Static Assets with zero Worker invocations.
- Update CI deployment verification and tests to assert `/live.json` (`200`) and `/api/live` (`301 -> /live.json`).

## v1.0.9 - 2026-12-28

- Emit static `GET /live.json` health endpoint at build output root with `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`, and `X-Robots-Tag: noindex`, served directly by Cloudflare Static Assets while keeping `/api/live` active.
- Bump `base-ci` pin to `v2026.29` and upgrade `@cloudflare/vite-plugin` to `2.2.3`.

## v1.0.8 - 2026-12-19

- Migrate from Biome and TypeScript CLI to Bun 1.5 native `fmt`, `lint`, and `check` via `bunfig.toml` and `.githooks/pre-commit` (`ed3491a`).
- Bump `base-ci` pins in `.github/workflows/pipeline.yml` and `.github/workflows/quality-slots.yml` to `v2026.28` (`75d55d94f2e58d570dac29bcda444b4ffa7b6efd`) and Bun to `1.5.0`, switching `S1: Types` to `bun-check` and `S2: Lint` to `bun-lint-fmt`.
- Remove `@biomejs/biome`, `typescript`, and `biome.json`; set `"packageManager": "bun@1.5.0"` and update `package.json` scripts, `bun.lock`, and `package-lock.json`.
- Format `index.html` and update `AGENTS.md` for Bun 1.5 checks, `.githooks/pre-commit`, and lint-rule parity notes.
