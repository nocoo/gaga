# Gaga

In-browser 3D play space (Three.js, Vite, TypeScript) where Taotao explores toys in a generated room (no scores), deployed via Cloudflare Workers Static Assets.
Docs: [README](README.md) · [English README](docs/README.en.md) · [Retrospective](Retrospective.md)

## Commands & Pitfalls

- No `.env` or database required; run with Bun (`bun@1.5.0`) or npm (`npm run dev` / `cf dev` on `127.0.0.1:5177`, `npm run preview` on `127.0.0.1:4177`).
- Cloudflare CLI (`cf@1.0.0`) commands: `bun run cf:typegen` (`cf workers types`), `bun run build` (`cf build`, outputs Build Output v1 to `.cloudflare/output/v1/workers/default/`), and `bun run deploy:check` (`cf deploy --prebuilt --dry-run`).
- Bun 1.5 native checks ([bunfig.toml](bunfig.toml)): `bun run typecheck` (`cf workers types && bun check --no-script`), `bun run lint` (`bun lint --no-script --max-warnings=0`), `bun run lint:fix` (`bun lint --no-script --fix`), `bun run format` (`bun fmt --check --no-script`), `bun run format:write` (`bun fmt --no-script`), and `bun run check` (`fmt --check` + `lint` + `check`).
- Local hook `.githooks/pre-commit` (enable with `git config core.hooksPath .githooks`) runs `bun fmt --staged --no-script`, `bun lint --staged --no-script --max-warnings=0`, an index-snapshot `bun check --no-script`, and `gitleaks git --staged --no-banner --redact` (fails closed if `gitleaks` is missing).

## Invariants

- All behavior is local (rules, A* pathfinding, generated art); never add remote models, accounts, or server-side simulation.
- For `/live.json` and monitoring setup, use `system1-live`. `vite.config.ts` emits static `live.json` served directly by Cloudflare Static Assets (0 Worker invocation, no Worker entrypoint) with `Cache-Control: no-store` and `X-Robots-Tag: noindex`; legacy `/api/live` returns `301 -> /live.json` via `public/_redirects`; never add D1 or remote `-test` Workers.
- Daily footprints live in browser `localStorage`; character position and in-progress actions are ephemeral; `window.__TAOTAO__` is dev-only.
- Audio starts muted until user-enabled; honor `prefers-reduced-motion` on first visit (start paused).
- `package.json` `"version"` is authoritative (rendered as `vX.Y.Z`); keep `bun.lock` and `package-lock.json` in sync (`G2` scans both).
- Worker `gagaya` ([cloudflare.config.ts](cloudflare.config.ts)) serves `https://gaga.hexly.ai` (`workersDev` and `previewUrls` disabled); B1 build artifacts live in `.cloudflare/output`.
- Production deploy requires owner authorization via `npm run deploy` (`cf deploy --prebuilt`) or [pipeline.yml](.github/workflows/pipeline.yml) (`main` push or `deploy=true`).

## Quality Exceptions

Follows `system1-quality` ([quality-slots.yml](.github/workflows/quality-slots.yml); `quality / Z1: Gate` gates CD in [pipeline.yml](.github/workflows/pipeline.yml)).

- `L1 Unit`: `planned` (no unit suite wired; `bun:test/no-focused-tests` and `bun:test/no-disabled-tests` are pre-enabled in `bunfig.toml`); docs review is `manual`.
- `L2 Runtime` / `L3 Integration`: `N/A` (pure static assets; `/live.json` and `/api/live` 301 redirect served at Static Assets layer); `L4 E2E`: `N/A` (low-maintenance repo).
- `S2: Lint` gap vs Biome: `bun lint` has no `css/*` or `html/*` rules (both were already disabled in the removed `biome.json`), no `performance/noDelete` rule (`src/main.ts` deletes `window.__TAOTAO__` in HMR dispose), and no `security/noSecrets` rule (covered by `G1: Secrets` `gitleaks`).
