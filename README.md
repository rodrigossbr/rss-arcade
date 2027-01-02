<div align="center">
  <img src="./public/img/logo-with-name.png" alt="RSS Arcade" width="240" />
  <h1>RSS Arcade</h1>
  <p><strong>Interactive portfolio of classic retro games built natively in the browser with modern Angular, reactive state management, Minimax AI, and real-time 60 FPS rendering</strong></p>

  <p><a href="./README.pt-br.md">Leia em Português (PT-BR)</a></p>

  [![Version](https://img.shields.io/badge/Version-1.5.0-brightgreen?style=flat-square)](./CHANGELOG.md)
  [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-arcade/?lang=en)
  [![Angular](https://img.shields.io/badge/Angular-22.3-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![SCSS](https://img.shields.io/badge/Sass-SCSS-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com/)
  [![Vitest](https://img.shields.io/badge/Vitest-4%20(146%20tests)-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
</div>

---

**RSS Arcade** is an interactive portfolio of classic retro games developed natively in the browser using modern **Angular 22 (Zoneless + Signals)**. The project demonstrates scalable modular architecture, reactive state persistence with `@rssbr/state-store`, dynamic RSS theming (**Arcade**, **Dark**, and **Light**), synthesized Web Audio sound effects, adversarial search AI (**Minimax + Alpha-Beta Pruning**), and high-FPS real-time rendering.

<div align="center">
  <img src="./docs/prints/home.jpg" alt="RSS Arcade Homepage" width="85%">
  <p><em>RSS Arcade dashboard — game selection screen with the new visual identity and dynamic themes.</em></p>
</div>

---

## Live Demo

Play directly in your browser on **GitHub Pages**:

👉 **https://rodrigossbr.github.io/rss-arcade/?lang=en**

---

## Tech Stack

| Layer / Purpose | Technology | Version |
| :--- | :--- | :--- |
| **Framework** | [Angular](https://angular.dev/) (Standalone, Zoneless, Signals, Lazy Loading) | `22.3` |
| **State Management** | [`@rssbr/state-store`](https://www.npmjs.com/package/@rssbr/state-store) (Open-source reactive state library) | `2.0.0` |
| **Audio Engine** | [`@rssbr/audio`](https://www.npmjs.com/package/@rssbr/audio) (Zero-dependency Web Audio API synthesizer & SFX library) | `1.0.3` |
| **i18n** | [`@rssbr/i18n-translate`](https://www.npmjs.com/package/@rssbr/i18n-translate) (Typed dictionary classes & pluralization) | `1.0.1` |
| **Responsive Media** | [`@rssbr/media-query`](https://www.npmjs.com/package/@rssbr/media-query) (Native `matchMedia` Signals & directives) | `1.0.0` |
| **Language** | TypeScript (`strict`) | `6.0` |
| **Styling & Identity** | SCSS (Dynamic **Arcade** / **Dark** / **Light** palettes with RSS Cobalt → Cyan → Emerald tokens) | — |
| **Quality & Testing** | Vitest + V8 Coverage (**62 test files, 146 tests**), ESLint 10 (`angular-eslint`), Stylelint 18, Prettier 3 | `4.0` |
| **CI / Deployment** | GitHub Actions (CI + automatic GitHub Pages deploy on `master`) | — |

---

## Included Games

### 1. Snake Classic 🐍
The classic snake game, reimagined with a grid-based architecture, audio feedback, and reactive state control.
- **Highlights:** Scoring system, wall collision toggle, win condition, sound effects with mute toggle, persisted high score, and progressive difficulty.

<div align="center">
  <img src="./docs/prints/snake.png" alt="Snake Gameplay" width="800">
</div>

### 2. River Strike (10 Stages) ✈️
A continuous vertical-scrolling aerial combat engine across **10 progressive stages** with distinct river biomes, central islands, patrolling helicopters, crossing enemy jets, and armored bridges at the end of every sector.
- **Mechanics:** Procedural river & island generation, fuel management with guaranteed depot pacing, throttle control (`↑`/`↓`), continuous auto-fire, unlocked-stage selector, and distinct collision vs. out-of-fuel feedback.
- **Engineering Highlights:**
  - Frame-rate-independent 60 FPS loop using `requestAnimationFrame` + delta time (`dt`) on **Zoneless Angular + Signals** (consistent speed on 60Hz, 120Hz, and 144Hz monitors).
  - Persistent high score & unlocked stage progress via `@rssbr/state-store` and retro Web Audio synthesizer SFX (`shoot`, `hit`, `explode`, `refuel`, `lowFuel`, `crash`, `stageClear`, `victory`).
  - Pixel-accurate AABB collision detection with `border-box` river banks/islands, river-bounded helicopter patrol logic, and visual animations isolated from transform positioning.
  - Modular entity system (Enemies, Jets, Bridges, Fuel, Projectiles) and GPU-optimized rendering (`will-change: transform`).

<div align="center">
  <img src="./docs/prints/river-strike.jpg" alt="River Strike Gameplay" width="800">
</div>

### 3. Jungle Pit (Atari Pitfall Tribute — 10 Stages) 🌴
A 60 FPS HTML5 Canvas retro-modern 2D platformer inspired by Atari 2600's *Pitfall!*, featuring **10 handcrafted stages** across 7 atmospheric biomes.
- **Mechanics:** Pendulum swinging vines, snapping crocodiles, rolling logs, campfires, cobras, pulsing quicksand, ladders to underground brick tunnels with patrolling scorpions & cave bats, collectible relics, and the Golden Idol finale.
- **Engineering Highlights:**
  - Frame-rate-independent 60 FPS Canvas loop (`requestAnimationFrame` + `dt`) with coyote time, jump buffering, and AABB hitbox padding.
  - Persistent unlocked stages, difficulty (Easy / Medium / Hard), & high score via `@rssbr/state-store`, synthesized Web Audio SFX (including retro vine yell), and responsive desktop + mobile touch controls.

<div align="center">
  <img src="./docs/prints/jungle-pit.png" alt="Jungle Pit Gameplay" width="800">
</div>

### 4. Cave Rescue (H.E.R.O.-inspired — 10 Stages, 3 Difficulties) ⛑️
A 60 FPS HTML5 Canvas underground rescue game inspired by Atari 2600's *H.E.R.O.*, featuring **10 multi-room cavern stages** and **3 persisted difficulty levels** (Easy, Medium, Hard).
- **Mechanics:** Jetpack/rotor flight, visor laser beam, TNT dynamite wall blasting (with laser barrier chipping to prevent softlocks), hanging lanterns that plunge rooms into headlamp darkness, magma walls, underground water, bats, spiders, snakes, beetles, and trapped miners.
- **Engineering Highlights:**
  - Seamless multi-room transitions across aligned `20×11` cavern grids, power gauge management, screen-shake explosions, and synthesized Web Audio SFX (`@rssbr/audio`).
  - Persistent high score, unlocked stages, and difficulty via `@rssbr/state-store`, plus responsive desktop + mobile touch controls.

<div align="center">
  <img src="./docs/prints/cave-rescue.png" alt="Cave Rescue Gameplay" width="800">
</div>

### 5. Turbo Horizon (Enduro-inspired — 10 Stages, 3 Difficulties) 🏎️
A 60 FPS pseudo-3D HTML5 Canvas endurance racer inspired by Atari 2600's *Enduro*, featuring **10 progressive stages**, dynamic weather/time-of-day cycling, and **3 persisted difficulty levels** (Easy, Medium, Hard).
- **Mechanics:** Smooth perspective curves, auto-cruise with turbo boost & braking, snow grip physics, night headlights & glowing rival taillights, dense horizon fog, overtaking targets, and off-road slowdown.
- **Engineering Highlights:**
  - Perspective road-strip renderer with sky/sun/stars/parallax hills, anti-block rival spawning, synthesized Web Audio SFX (`@rssbr/audio`), persisted progress (`@rssbr/state-store`), and responsive mobile touch controls.

<div align="center">
  <img src="./docs/prints/turbo-horizon.png" alt="Turbo Horizon Gameplay" width="800">
</div>

### 6. Cyber Maze (Pac-Man-inspired — 10 Stages, 3 Difficulties) 👾
A 60 FPS HTML5 Canvas neon maze arcade game featuring **10 symmetric handcrafted mazes**, **4 distinct ghost AI personalities**, **3 persisted difficulty levels** (Easy, Medium, Hard), and **10 stage-specific chiptune BGMs**.
- **Mechanics:** Corner-buffered smooth turning, horizontal warp tunnels, 4 Power Cores (frightened mode + combo scoring `200 → 400 → 800 → 1600`), ghost house regeneration (no infinite farming), bonus cyber-fruits (at 35% & 70% dots eaten), and sub-stepped collision accuracy.
- **Engineering Highlights:**
  - All 10 mazes mathematically proven 100% reachable via BFS in unit tests.
  - Persistent high score, unlocked stages, & difficulty via `@rssbr/state-store`, synthesized Web Audio SFX (`@rssbr/audio`), and responsive mobile D-pad touch controls (`@rssbr/media-query`).

<div align="center">
  <img src="./docs/prints/cyber-maze.jpg" alt="Cyber Maze Gameplay" width="800">
</div>

### 7. Checkers (Damas Brasileiras) ♟️
Classic Brazilian Checkers featuring an AI powered by **Minimax with Alpha-Beta Pruning** and a local 2-player mode.
- **Rules:** Mandatory capture with majority rule, backward captures for regular pieces, multi-jump chains, flying kings, and 40-move draw detection.
- **Engineering Highlights:**
  - Deterministic **Minimax + Alpha-Beta Pruning** AI with 3 difficulty levels (Easy, Medium, Hard), move ordering, and positional heuristics.
  - Step-by-step AI multi-jump execution, Undo move history (`Z`), persisted win/streak stats via `@rssbr/state-store`, synthesized Web Audio SFX, and WCAG AA accessible 8×8 board controls.

<div align="center">
  <img src="./docs/prints/checkers.png" alt="Checkers Gameplay" width="800">
</div>

### 8. Tetris 🧱 *(In Development)*
- **Focus:** Tetromino rotation, line-clear scoring, progressive gravity curve, and responsive controls.

---

## Project Architecture

Structured with focus on scalability and separation of concerns (Modular Monolith):

```text
public/
├── favicon.png            # RSS Arcade brand favicon
└── img/
    └── logo-arcade.png    # RSS Arcade brand mark
src/
├── assets/sounds/         # Retro game audio assets (.ogg)
├── styles/                # Shared SCSS palettes (Arcade / Dark / Light)
└── app/
    ├── core/              # Singleton services, i18n, Theme service & shared types
    ├── features/          # Independent lazy-loaded game modules
    │   ├── home/          # RSS Arcade Dashboard & game cards
    │   ├── snake-game/    # Grid engine, audio, and Snake UI
    │   ├── river-strike/  # 10-stage aerial combat engine, synth audio, and River Strike UI
    │   ├── jungle-pit/    # 10-stage Canvas platformer engine, renderer, synth audio, and UI
    │   ├── cave-rescue/   # 10-stage multi-room jetpack rescue engine, renderer, synth audio, and UI
    │   ├── turbo-horizon/ # 10-stage pseudo-3D endurance racing engine, renderer, synth audio, and UI
    │   ├── cyber-maze/    # 10-stage neon maze game, ghost AI, renderer, synth audio, and UI
    │   └── checkers/      # Brazilian Checkers rules, Minimax AI, synth audio, and UI
    └── shared/            # Reusable components & directives (Back button, Theme selector, Tooltip)
```

### Key Patterns Used

- **Angular Signals & Zoneless:** Reactive, high-performance, and leak-free state management.
- **Standalone Components & Lazy Loading:** NgModule-free architecture with on-demand route chunks per game.
- **Dynamic RSS Theming:** CSS custom properties with RGB channels generated via Sass across Arcade, Dark, and Light themes.
- **Automated Quality Gates:** Prettier, ESLint (TS + Angular Templates + A11y), Stylelint, and Vitest V8 coverage reports.

---

## Getting Started

### Prerequisites
- **Node.js 22+** and **npm 10+**

### 1. Install dependencies

```bash
npm install
```

### 2. Run locally

```bash
npm start
```

### 3. Build, Lint & Tests

```bash
npm run format:check    # Verify Prettier formatting
npm run lint            # ESLint (TS + HTML + Accessibility) + Stylelint (SCSS)
npm run test:ci         # Run unit tests once with V8 coverage report (HTML + LCOV)
npm run build           # Production build
npm run build:gh-pages  # Production build with /rss-arcade/ base-href for GitHub Pages
```

---

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for the full history of changes.

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
