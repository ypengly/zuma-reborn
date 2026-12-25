# 🐸 ZUMA REBORN — The Ancient Marble Quest

<div align="center">

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Canvas 2D](https://img.shields.io/badge/Canvas-2D-22C55E?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Web Audio](https://img.shields.io/badge/Web_Audio-Synthesized-FF6B6B?style=for-the-badge)
![Vitest](https://img.shields.io/badge/Vitest-0A9EDC?style=for-the-badge&logo=vitest&logoColor=white)
![Save](https://img.shields.io/badge/Save-Versioned_LocalStorage-FFA500?style=for-the-badge)
![Zero Assets](https://img.shields.io/badge/Zero-Third_Party_Assets-4CAF50?style=for-the-badge)
![Core v0.1](https://img.shields.io/badge/Status-Core_v0.1-FFA500?style=for-the-badge)

**A marble-shooting puzzle game in the spirit of the 2000s classics.**

*Aim the frog, shoot marbles into a moving chain, match 3+ colors and trigger chain reactions.*

[🚀 Commands](#-commands) • [🎮 Controls](#-controls) • [✨ Included](#-status) • [🏗️ Architecture](#-architecture) • [🗺️ Roadmap](#-not-yet-built)

</div>

---

## 📖 Overview

**ZUMA REBORN** is a **marble-shooting puzzle game** in the spirit of the **2000s classics**.

### Core Idea

> **Match 3+ colors. Trigger chain reactions. Survive the moving chain.**
>
> **Framework-free game code** — **React never touches physics.**

### The Marble Flow

```mermaid
flowchart LR
    Aim["🎯 Aim<br/>mouse · touch · arrows"] --> Shoot["🔮 Shoot<br/>click · tap · Enter"]
    Shoot --> Insert["📥 Insert<br/>into the moving chain"]
    Insert --> Match["✨ Match 3+<br/>same color"]
    Match --> Remove["💥 Remove<br/>+ chain reactions"]
    Remove --> Combo["🔥 Combo<br/>scoring multiplier"]
    Combo --> Special["⚡ Specials<br/>bomb · lightning<br/>slow · freeze · rainbow"]
    Special --> Chain["🐍 Chain continues"]
    Chain --> Aim

    style Aim fill:#61DAFB,color:#000
    style Shoot fill:#FF6B6B,color:#fff
    style Insert fill:#8B5CF6,color:#fff
    style Match fill:#22C55E,color:#fff
    style Remove fill:#FFB454,color:#000
    style Combo fill:#FFD700,color:#000
    style Special fill:#0EA5E9,color:#fff
    style Chain fill:#0f3460,color:#fff
```

---

## 📊 Status

> **This is the playable core (v0.1).**

### ✅ Implemented

<div align="center">

| Feature | Details |
|:-------:|---------|
| **🐍 Moving chain** | **On smooth curved tracks** |
| **🐸 Shooter** | **Next-marble preview and swap** |
| **📥 Insertion + matching** | **Insert, match, chain reactions** |
| **🔥 Combo scoring** | **Configurable scoring with multipliers** |
| **⚡ Specials** | **Bomb · lightning · slow · freeze · rainbow** |
| **🎮 Three Adventure levels** | — |
| **♾️ Endless Arcade** | — |
| **⏱️ 90-second Time Attack** | — |
| **🎨 Pattern (color-blind) mode** | — |
| **💾 Versioned LocalStorage save** | — |
| **🎮 Mouse / touch / keyboard controls** | — |
| **🧪 Unit tests** | — |

</div>

### ❌ Not Yet Built *(from the master spec)*

<div align="center">

| Feature | Status |
|:-------:|:------:|
| **↩️ Reverse marbles** | ❌ |
| **💥 Explosion marbles** | ❌ |
| **✖️ Multiplier marbles** | ❌ |
| **📅 Daily Challenge** | ❌ |
| **🌍 Worlds 4–5** | ❌ |
| **🛤️ 15+ tracks** | ❌ |
| **🐸 Frog skins / shop / coins** | ❌ |
| **🏆 Achievements** | ❌ |
| **📊 Leaderboard** | ❌ |
| **🎵 Music and recorded sound effects** | ❌ |
| **🎭 Playwright tests** | ❌ |
| **🔌 Zustand / Howler integration** | ❌ |

</div>

---

## 🚀 Commands

```bash
npm install
npm run dev       # dev server
npm run build     # type-check + production build (dist/)
npm run preview
npm run test      # vitest
```

---

## 🎮 Controls

<div align="center">

| Input | Action |
|:-----:|--------|
| **Mouse / touch** | Aim |
| **Click / tap** | Shoot |
| **Right-click** or **Space** | Swap |
| **Arrow keys** | Rotate |
| **Enter** | Shoot |
| **P / Esc** | Pause |
| **C** | Toggle patterns *(color-blind mode)* |

</div>

---

## 🏗️ Architecture

### System Overview

```mermaid
flowchart TB
    subgraph ENGINE["⚙️ Engine (Framework-Free)"]
        Config["GameConfig.ts<br/>constants · types"]
        Track["TrackSystem.ts<br/>Catmull-Rom path<br/>+ position-by-distance"]
        Chain["MarbleChain.ts<br/><em>unit-tested</em><br/>generate · insert · remove<br/>gaps · match runs"]
        Score["ScoreSystem.ts<br/>configurable scoring"]
        Game["GameEngine.ts<br/>loop (fixed 120 Hz)<br/>input · shooting · collisions<br/>specials · game states"]
        Render["Renderer.ts<br/>Canvas 2D drawing"]
        Audio["Audio.ts<br/>synth beeps"]
    end

    subgraph DATA["📦 Data"]
        Levels["levels.ts"]
        Tracks["tracks.ts"]
        Marbles["marbles.ts"]
    end

    subgraph STORES["💾 Stores"]
        Save["saveStore.ts<br/>versioned LocalStorage"]
    end

    subgraph UI["🖥️ UI"]
        Menu["components/menu/"]
        Results["components/results/"]
        App["app/App.tsx<br/>canvas + overlays"]
    end

    subgraph TESTS["🧪 Tests"]
        Unit["vitest unit tests"]
    end

    ENGINE --> UI
    DATA --> ENGINE
    STORES --> UI
    ENGINE --> TESTS

    style ENGINE fill:#8B5CF6,color:#fff
    style DATA fill:#22C55E,color:#fff
    style STORES fill:#FFA500,color:#000
    style UI fill:#61DAFB,color:#000
    style TESTS fill:#FF6B6B,color:#fff
```

### 📂 Project Structure

```
zuma-reborn/
├── src/
│   ├── engine/          framework-free game code
│   │                    (React never touches physics)
│   │   ├── GameConfig.ts   constants · types
│   │   ├── TrackSystem.ts  Catmull-Rom path
│   │   │                   + position-by-distance
│   │   ├── MarbleChain.ts  chain logic: generate,
│   │   │                   insert, remove, gaps,
│   │   │                   match runs (unit-tested)
│   │   ├── ScoreSystem.ts  configurable scoring
│   │   ├── GameEngine.ts   loop (fixed 120 Hz step),
│   │   │                   input, shooting, collisions,
│   │   │                   specials, game states
│   │   ├── Renderer.ts     Canvas 2D drawing
│   │   └── Audio.ts        synth beeps
│   │
│   ├── data/            levels.ts · tracks.ts · marbles.ts
│   │                    (add levels here)
│   │
│   ├── stores/          saveStore.ts
│   │                    (versioned LocalStorage)
│   │
│   ├── components/      menu/ · results/ (React UI)
│   │
│   └── app/
│       └── App.tsx      canvas + overlays
│
└── tests/               vitest unit tests
```

### Design Principles

<div align="center">

| Principle | Implementation |
|:---------:|---------------|
| **🧠 Engine is framework-free** | **React never touches physics** — **`src/engine` has no React dependency** |
| **⏱️ Fixed 120 Hz step** | **The loop steps at a fixed rate** — **independent of render frame rate** |
| **🛤️ Smooth curved tracks** | **Catmull-Rom paths** — **positions computed by distance along the path** |
| **⛓️ Chain logic is unit-tested** | **`MarbleChain.ts`** — **generate, insert, remove, gaps, and match runs** |
| **📊 Scoring is configurable** | **`ScoreSystem.ts`** — **one source of truth for points** |
| **📦 Content is data** | **Levels, tracks, and marbles** — **all in `src/data/`** |
| **🎨 No third-party assets** | **All graphics drawn in code** · **all sounds synthesized** |
| **💾 Versioned save** | **LocalStorage with a version field** |

</div>

### ➕ Adding a Level

> **Append an entry to `LEVELS` in `src/data/levels.ts` with control points.**

---

## 🚢 Deploy

```bash
npm run build
```

**Then deploy `dist/` to Vercel or Netlify** — **build command `npm run build`**, **output `dist`**.

---

## 🙏 Credits

> **All graphics are drawn in code and sounds are synthesized** — **no third-party assets.**

---

## 🗺️ Roadmap

### ✅ Current — Core v0.1

- [x] React + TypeScript + Vite foundation
- [x] Canvas 2D rendering
- [x] **Moving chain** on smooth curved tracks
- [x] **Catmull-Rom path** with position-by-distance
- [x] **Shooter** with next-marble preview and swap
- [x] **Insertion** and **matching**
- [x] **Chain reactions**
- [x] **Combo scoring** with configurable scoring system
- [x] **Five specials** — bomb, lightning, slow, freeze, rainbow
- [x] **3 Adventure levels**
- [x] **Endless Arcade**
- [x] **90-second Time Attack**
- [x] **Pattern (color-blind) mode**
- [x] **Versioned LocalStorage save**
- [x] **Mouse, touch, and keyboard controls**
- [x] **Fixed 120 Hz step**
- [x] **Framework-free engine**
- [x] **Unit-tested chain logic**
- [x] **Synthesized audio**
- [x] **Procedural graphics**

### 🔜 Not Yet Built

- [ ] **Reverse marbles**
- [ ] **Explosion marbles**
- [ ] **Multiplier marbles**
- [ ] **Daily Challenge**
- [ ] **Worlds 4–5**
- [ ] **15+ tracks**
- [ ] **Frog skins, shop, coins**
- [ ] **Achievements**
- [ ] **Leaderboard**
- [ ] **Music and recorded sound effects**
- [ ] **Playwright tests**
- [ ] **Zustand / Howler integration**

---

## 🤝 Contributing

Contributions are welcome. Please:

1. Fork the repository
2. **Keep the engine framework-free** — React must never touch physics
3. **Keep the fixed 120 Hz step** — physics must be frame-rate independent
4. **Keep chain logic unit-tested** — `MarbleChain.ts` is the contract
5. **Keep content in `src/data/`** — levels, tracks, and marbles are data
6. **Keep scoring in `ScoreSystem.ts`** — one source of truth
7. **Never ship a third-party asset** — graphics are drawn, sounds are synthesized
8. **Keep saves versioned** — migrations must not wipe progress
9. **Add tests for any new rule**
10. Submit a Pull Request

### Guidelines

- **Never let the engine depend on React**
- **Never break frame-rate independence**
- **Never bypass `MarbleChain`** for match logic
- **Never ship an asset file**
- **Never present a stub as a feature** — the **Not Yet Built** section is the standard

---

## 📜 License

MIT — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- **The 2000s classics** — for the marble-shooting genre this honors
- **Canvas 2D** — for making procedural graphics this satisfying
- **Web Audio API** — for a game with zero audio files
- **Every player who's ever chained a combo across the screen** — this one's for you

---

<div align="center">

### 🐸 AIM. SHOOT. MATCH. CHAIN.

**A marble-shooting puzzle game in the spirit of the 2000s classics.**

**Playable core v0.1. Framework-free engine. Fixed 120 Hz. Zero third-party assets.**

<br>

> 🎮 **Mouse · touch · keyboard** — **every way to play.**

<br>

⭐ If ZUMA REBORN brought back marble-shooting memories, consider giving it a star.

<br>

[⬆ Back to Top](#-zuma-reborn--the-ancient-marble-quest)

</div>
