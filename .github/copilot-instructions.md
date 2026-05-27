# Copilot Instructions for `LAZYCLE`

## Build, test, and lint commands

- Install deps: `npm install`
- Dev server: `npm run dev` (Vite on port 3000, opens browser)
- Production build: `npm run build`
- Full tests: `npm run test`
- Watch tests: `npm run test:watch`
- Single test file: `npx vitest run tests/core/GameInput.test.ts` (replace with any `tests/**/.test.ts` path)
- Lint: no lint script is currently configured in `package.json`

## High-level architecture

- Entry point is `src/index.ts`, which creates `Game` (`src/core/Game.ts`) and starts the RAF loop.
- `Game` is the runtime orchestrator: it wires rendering (`Renderer`), world setup (`Arena`), player movement/trails (`CycleManager` + `Lightcycle`), UI (`UIManager`), audio (`AudioManager`), and pure game-state helpers from `src/gamestate`.
- Rendering is Three.js scene + post-processing bloom in `src/rendering/Renderer.ts`; arena and cycle visuals are assembled in their own modules and added to the shared scene.
- Input flow is event-based: `UIManager` dispatches window events (`game-start`, `input`), and `Game` consumes them to update cycle heading and race state.
- Collision flow is split: scene/trail geometry is maintained in cycle managers, while collision math is pure in `src/collision/index.ts` and called from `Game`.
- State flow is mostly immutable helper functions (`src/gamestate`, `src/network`), with side-effectful orchestration in classes (`Game`, `Renderer`, `CycleManager`, `UIManager`).
- There are two network codepaths:
  - `src/network/*`: pure network-state/message utilities (covered by tests).
  - `src/networking/*`: typed WebSocket protocol/client/sync classes for multiplayer plumbing (not currently wired into `Game` startup).

## Key conventions in this repo

- Tests mirror source domains (`tests/<domain>/...` maps to `src/<domain>/...`) and run in jsdom (`vitest.config.ts`).
- Many gameplay invariants are encoded via tests around private runtime behavior (for example, `tests/core/GameInput.test.ts` calls `Game` prototype methods directly on a fake object).
- Input semantics are intentional and should be preserved:
  - Left/Right + A/D represent horizontal turn intent.
  - Up/W maps to world `-Z`, Down/S maps to world `+Z`.
  - Immediate reverse direction requests are ignored.
- Tunables live in static config classes (`src/config/GameConfig.ts`, `ArenaConfig.ts`, `SceneConfig.ts`) rather than ad-hoc literals.
- Trail rendering uses paired meshes (core + glow) and explicit disposal when trimming/resetting trails to avoid leaking Three.js resources.
- UI-to-game communication uses custom DOM events instead of direct class coupling; keep this contract stable when changing UI or input handling.
- When work is tied to Squad automation, use `.squad/team.md`, `.squad/routing.md`, and `.squad/decisions.md` as the authoritative workflow/decision context.
