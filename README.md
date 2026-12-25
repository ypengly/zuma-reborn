# ZUMA REBORN — The Ancient Marble Quest

A marble-shooting puzzle game in the spirit of the 2000s classics. Aim the frog, shoot marbles into a moving chain, match 3+ colors and trigger chain reactions.

## Status
This is the **playable core (v0.1)**. Implemented: moving chain on smooth curved tracks, shooter with next-marble preview and swap, insertion, matching, chain reactions, combo scoring, specials (bomb, lightning, slow, freeze, rainbow), 3 Adventure levels, endless Arcade, 90-second Time Attack, pattern (color-blind) mode, versioned LocalStorage save, mouse/touch/keyboard controls, unit tests.

Not yet built (from the master spec): reverse/explosion/multiplier marbles, Daily Challenge, worlds 4–5 and 15+ tracks, frog skins/shop/coins, achievements, leaderboard, music and recorded sound effects, Playwright tests, Zustand/Howler integration.

## Commands
```
npm install
npm run dev       # dev server
npm run build     # type-check + production build (dist/)
npm run preview
npm run test      # vitest
```

## Controls
Mouse/touch aim · click/tap shoot · right-click or Space swap · arrows rotate · Enter shoot · P/Esc pause · C patterns.

## Architecture
```
src/
  engine/        framework-free game code (React never touches physics)
    GameConfig.ts   constants, types
    TrackSystem.ts  Catmull-Rom path + position-by-distance
    MarbleChain.ts  chain logic: generate, insert, remove, gaps, match runs (unit-tested)
    ScoreSystem.ts  configurable scoring
    GameEngine.ts   loop (fixed 120 Hz step), input, shooting, collisions, specials, game states
    Renderer.ts     Canvas 2D drawing
    Audio.ts        synth beeps
  data/          levels.ts, tracks.ts, marbles.ts  (add levels here)
  stores/        saveStore.ts (versioned LocalStorage)
  components/    menu/, results/  (React UI)
  app/App.tsx    canvas + overlays
tests/           vitest unit tests
```
To add a level, append an entry to `LEVELS` in `src/data/levels.ts` with control points.

## Deploy
`npm run build`, then deploy `dist/` to Vercel or Netlify (build command `npm run build`, output `dist`).

## Credits
All graphics are drawn in code and sounds are synthesized; no third-party assets.
