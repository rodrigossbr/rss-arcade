<div align="center">
  <h1>🕹️ Rodrigo's Arcade</h1>
  <p><strong>Interactive portfolio of classic retro games built natively in the browser with modern Angular, reactive state management, and real-time 60 FPS rendering</strong></p>

  <p><a href="./README.pt-br.md">Leia em Português (PT-BR)</a></p>

  [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-22c55e?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-arcade/)
  [![Angular](https://img.shields.io/badge/Angular-22.3-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![SCSS](https://img.shields.io/badge/Sass-SCSS-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com/)
  [![Vitest](https://img.shields.io/badge/Vitest-4-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
</div>

---

An interactive portfolio of retro games developed natively in the browser using modern **Angular**. This project demonstrates scalable modular architecture, reactive state management with Signals and `@rssbr/state-store`, dynamic retro theming, and performance optimization for real-time frame rendering.

<div align="center">
  <img src="./docs/prints/home.png" alt="Homepage" width="80%">
  <p><em>Arcade dashboard — initial game selection screen.</em></p>
</div>

---

## Live Demo

Play directly in your browser on **GitHub Pages**:

👉 **https://rodrigossbr.github.io/rss-arcade/**

---

## Tech Stack

| Layer / Purpose | Technology | Version |
| :--- | :--- | :--- |
| **Framework** | [Angular](https://angular.dev/) (Standalone, Zoneless, OnPush, Signals, Lazy Loading) | `22.3` |
| **State Management** | [`@rssbr/state-store`](https://www.npmjs.com/package/@rssbr/state-store) (Open-source reactive state library) | `2.0.0` |
| **Language** | TypeScript | `6.0` |
| **Styling** | SCSS (Dynamic Retro / Dark / Light palettes with RGB tokens) | — |
| **Quality & Testing** | Vitest + V8 Coverage, ESLint 10 (`angular-eslint`), Stylelint 18, Prettier 3 | `4.0` |
| **CI / Deployment** | GitHub Actions (CI + automatic GitHub Pages deploy) | — |

---

## Included Games

### 1. Snake Classic 🐍
The classic snake game, reimagined with a grid-based architecture, audio feedback, and reactive state control.
- **Highlights:** Scoring system, wall collision toggle, power-ups, sound effects with mute toggle, and progressive difficulty.

<div align="center">
  <img src="./docs/prints/snake.png" alt="Snake Gameplay" width="800">
</div>

### 2. River Raid (Atari Tribute) ✈️
A continuous physics engine with infinite vertical scrolling inspired by the Atari 2600 classic.
- **Mechanics:** Procedural river/map generation (never repeats) and continuous auto-fire system.
- **Engineering Highlights:**
  - Frame-rate-independent 60 FPS loop using `requestAnimationFrame` + delta time (`dt`) on **Zoneless Angular + Signals** (consistent speed on 60Hz, 120Hz, and 144Hz monitors).
  - Persistent high score via `@rssbr/state-store`.
  - AABB collision detection with *Hitbox Padding* for fairer and smoother gameplay.
  - Modular entity system (Enemies, Fuel, Projectiles).
  - GPU-optimized animations (`will-change: transform`).

<div align="center">
  <img src="./docs/prints/river-raid.png" alt="River Raid Gameplay" width="800">
</div>

### 3. Checkers ♟️ *(In Development)*
- **Focus:** Artificial Intelligence and decision-making algorithms using **Minimax**.

---

## Project Architecture

Structured with focus on scalability and separation of concerns (Modular Monolith):

```text
src/
├── assets/sounds/         # Retro game audio assets (.ogg)
├── styles/                # Shared SCSS palettes and global retro theme
└── app/
    ├── core/              # Singleton services, Audio engine, and global Store
    ├── features/          # Independent lazy-loaded game modules
    │   ├── home/          # Arcade Dashboard interface
    │   ├── snake-game/    # Grid engine, audio, and Snake UI
    │   └── river-raid/    # Physics engine and River Raid UI
    └── shared/            # Reusable components (e.g., Arcade Back Button)
```

### Key Patterns Used

- **Angular Signals:** Reactive, performant, and leak-free state management.
- **Standalone Components:** NgModule-free architecture for cleaner code and smaller bundles.
- **Lazy Loading:** Each game is loaded on demand via Angular Router.
- **SCSS:** Component-scoped styling with variables and retro/neon palettes.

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

### 3. Build & Tests

```bash
npm run lint            # ESLint (TS + HTML + Accessibility) + Stylelint (SCSS)
npm run test:ci         # Run unit tests once with V8 coverage (Vitest)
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
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
