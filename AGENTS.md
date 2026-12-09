# Gaga

In-browser 3D play space (Three.js, Vite, TypeScript) where Taotao explores toys in a generated room (no scores), deployed via Cloudflare Workers Static Assets.
Docs: [README](README.md) · [English README](docs/README.en.md) · [Retrospective](Retrospective.md)

## Commands & Pitfalls

- No `.env` or database required; run with Bun or npm (`npm run dev` on `127.0.0.1:5177`, `npm run preview` on `127.0.0.1:4177`).
- No local Git hooks are installed; run `bun run typecheck`, `bun run lint`, and `bun run build` manually before committing.

## Invariants

- All behavior is local (rules, A* pathfinding, generated art); never add remote models, accounts, or server-side simulation.
- `worker.js` only serves static assets and rewrites `/api/live` to `/api/live.json` (emitted by `vite.config.ts`); never add D1 or remote `-test` Workers.
- Daily footprints live in browser `localStorage`; character position and in-progress actions are ephemeral; `window.__TAOTAO__` is dev-only.
- Audio starts muted until user-enabled; honor `prefers-reduced-motion` on first visit (start paused).
- `package.json` `"version"` is authoritative (rendered as `vX.Y.Z`); keep `bun.lock` and `package-lock.json` in sync (`G2` scans both).
- Worker `gagaya` ([wrangler.jsonc](wrangler.jsonc)) serves `https://gaga.hexly.ai` (`workers_dev` and `preview_urls` disabled).
- Production deploy requires owner authorization via `npm run deploy` or [pipeline.yml](.github/workflows/pipeline.yml) (`main` push or `deploy=true`).

## Quality Exceptions

Follows `system1-quality` ([quality-slots.yml](.github/workflows/quality-slots.yml); `quality / Z1: Gate` gates CD in [pipeline.yml](.github/workflows/pipeline.yml)).

- `L1 Unit`: `planned` (no unit suite wired); docs review is `manual`.
- `L2 Runtime` / `L3 Integration`: `N/A` (static asset app; `/api/live` is a Worker rewrite); `L4 E2E`: `N/A` (low-maintenance repo).
