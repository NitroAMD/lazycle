# LAZYCLE

LAZYCLE - a fast-paced lightcycle game inspired by classic Tron-like gameplay.

## Requirements

- Node.js 20+ (recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

The dev server runs on `http://localhost:3000`.

## Play on your local network

Vite is configured with `host: 0.0.0.0`, so other devices on your network can connect.

1. Start the game:
   ```bash
   npm run dev
   ```
2. Find your machine IP:
   ```bash
   hostname -I
   ```
3. Open from another device:
   `http://<your-local-ip>:3000`

## Build and preview

```bash
npm run build
npm run preview
```

## Tests

- Full test suite:
  ```bash
  npm run test
  ```
- Watch mode:
  ```bash
  npm run test:watch
  ```
- Single test file:
  ```bash
  npx vitest run tests/core/GameInput.test.ts
  ```

## Controls

- Start race: **Start Race** button
- Turn left/right: **Left/Right arrows** or **A/D**
- Directional assist: **Up/Down arrows** or **W/S**
- Quick restart (keyboard): **R**
- In-race restart (HUD): **Reset** button

## Menu and scoreboard

- Set your rider name from the main menu or **Options**.
- Scores are tracked in a top-5 scoreboard shown on the front page.
- Each score keeps the rider name that was active when that run ended.
- **Reset All** clears both scoreboard entries and rider name.

## Audio and bots

- Menu/start screen includes built-in retro arcade-style background music.
- Bot steering includes improved wall/trail lookahead and anti-loop behavior to reduce tight circling.
