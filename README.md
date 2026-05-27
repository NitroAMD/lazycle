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
- Restart: **R**

