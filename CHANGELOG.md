# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.5.0] - 2027-01-02

### Added
- **Cyber Maze** (`/cyber-maze`): Pac-Man-inspired neon arcade game featuring **10 symmetric `19×21` mazes** with unique visual themes, progressive speeds, warp tunnels, **4 power cores**, and bonus cyber-fruits spawning at 35% and 70% dots eaten.
- **4 distinct ghost AI personalities** (`blinky`, `pinky`, `inky`, `clyde`) with scatter/chase cycles, frightened mode, combo scoring, and respawn logic inside the ghost house.
- **3 persisted difficulty levels** (Easy, Medium, Hard) via `CyberMazeSettingsStore` (`@rssbr/state-store`).
- **10 stage-specific chiptune BGM tracks** and synthesized Web Audio SFX (`@rssbr/audio`), **mobile D-pad touch controls** (`@rssbr/media-query`), **PT/EN i18n** (`@rssbr/i18n-translate`), and Home card (`cyber-maze-card`).
- **Expanded Vitest suite** covering Cyber Maze stages (with BFS reachability proof for all 10 mazes), engine, renderer, audio, settings store, and board component (**62 test files, 146 passing tests**).

### Fixed
- **Sub-stepped physics and edge-case hardening in Cyber Maze**: added `MAX_SUBSTEP_SEC = 0.016` sub-stepping, widened eaten-ghost gate capture with snap-to-door, prevented infinite power-core combo farming (`regeneratedGhosts`), and improved viewport fit (`max-width: min(520px, 74vh)`).

## [1.4.0] - 2027-01-02

### Changed
- **Renamed River Raid to River Strike** across the entire codebase, routes (`/river-strike`), state store (`RIVER_STRIKE`), i18n dictionaries, assets (`docs/prints/river-strike.png`), `package.json`, and documentation.

### Added
- **Global synthesized background music (BGM)** (`ArcadeMusicService` + `ArcadeMusicTracksData`) with **42 distinct looping chiptune tracks** (10 per stage for River Strike, Jungle Pit, Cave Rescue, and Turbo Horizon, plus dedicated tracks for Snake and Checkers) and a persistent top-bar **Music ON/OFF** toggle (`🎵` / `🔇`).
- **Dynamic car engine sound in Turbo Horizon** responding continuously to speed, turbo boost, and off-road driving.
- **Turbo Horizon** (`/turbo-horizon`): Enduro-inspired pseudo-3D HTML5 Canvas endurance racer with **10 stages**, **3 persisted difficulties** (Easy, Medium, Hard), dynamic day/sunset/night/snow/fog/dawn weather cycles, headlights, snow grip physics, turbo boost & braking, synthesized Web Audio SFX (`@rssbr/audio`), unlocked-stage selector, and mobile touch controls.
- **3 persisted difficulty levels in Jungle Pit** (Easy, Medium, Hard) scaling lives, time limit, log/enemy speeds, and score multiplier.
- **Cave Rescue** (`/cave-rescue`): H.E.R.O.-inspired HTML5 Canvas underground rescue game with **10 multi-room cavern stages**, **3 persisted difficulties** (Easy, Medium, Hard), jetpack flight, laser visor, TNT wall blasting, destructible lanterns & dark headlamp spotlight rooms, magma/water hazards, 4 animated enemy types, synthesized Web Audio SFX (`@rssbr/audio`), unlocked-stage selector, and mobile touch controls.
- **10-stage River Strike campaign** with progressive river biomes, central islands, crossing enemy jets, armored bridges with HP bars, throttle controls (`↑`/`↓`), unlocked-stage selector, stage-clear bonus overlay, victory finale, and new synth SFX (`hit`, `stageClear`, `victory`).

### Fixed
- **Ghost collision bugs in River Strike**: moved `float-heli` keyframe animation off `.entity` onto `.sprite.heli` so helicopters are no longer stuck visually at `(0, 0)`, added `box-sizing: border-box` and `top: 0` on river slices/banks/islands, bounded helicopter patrols inside the active river channel (avoiding islands), moved the viewport border outside `.game-viewport`, and distinguished `OUT_OF_FUEL` vs. `COLLISION` Game Over messages.

## [1.2.0] - 2026-12-26

### Added
- **RSS Brand Visual Identity** across all 3 dynamic themes (Arcade, Dark, Light): vector logo (`public/img/logo-arcade.svg`) and favicon (`public/favicon.svg`) featuring the signature `{ }` braces and royal-cobalt → cyan → emerald gradient wave, standardized Home header/footer with dynamic version badge from `package.json`, and refreshed cards, back button, theme selector, and overlays.
- **Updated READMEs & screenshots** (`docs/prints/home.jpg`, `docs/prints/checkers.png`, and header logo in both `README.md` and `README.pt-br.md`).
- **Expanded Vitest component test suite** across River Raid, Snake, Checkers, and Home (93 passing tests, 97%+ line coverage).

### Changed
- **Default branch migrated from `main` to `master`** across GitHub Actions workflows (`ci.yml`, `deploy-pages.yml`) and footer license links.

### Fixed
- **Light-theme contrast** on Snake overlay headings (`$text-main: var(--neutral-900)`), Snake active settings toggles, and River Raid fuel tank labels.
- **Deterministic single-move AI test** in `CheckersAiService` unit tests.

## [1.1.0] - 2026-12-26

### Added
- **Checkers (Damas Brasileiras)** lazy-loaded game feature (`/checkers`) with full Brazilian Checkers rules (mandatory capture with majority rule, backward captures for regular pieces, multi-jump chains, flying kings, and 40-move draw detection).
- **Minimax + Alpha-Beta Pruning AI (`CheckersAiService`)** with 3 difficulty levels (Fácil, Médio, Difícil), move ordering, positional heuristics, and local 2-player mode (`VS IA` / `2 Jogadores`).
- **Checkers Undo history, persisted stats (`CheckersSettingsStore`), synthesized Web Audio SFX (`CheckersAudioService`), and WCAG AA accessible 8×8 board** with keyboard shortcuts (`Z`, `Esc`).
- **Upcoming Tetris teaser** preserved in the "Em Breve" Home dashboard card.

## [1.0.0] - 2026-12-17

### Added
- **GitHub Pages automatic deployment** workflow (`.github/workflows/deploy-pages.yml`) with `build:gh-pages` (`--base-href /rss-arcade/`), SPA fallback (`404.html`), and `.nojekyll`.
- **CI workflow** (`.github/workflows/ci.yml`) running Prettier check (`npm run format:check`), ESLint, Stylelint, Vitest with V8 coverage (`npm run test:ci`), and production builds on pushes and pull requests to `main`.
- **ESLint 10 (`angular-eslint` + `typescript-eslint`)**, **Stylelint 18 (`stylelint-config-standard-scss`)**, and **Vitest V8 coverage** (`@vitest/coverage-v8`) configuration.
- **MIT `LICENSE`** file and standardized bilingual documentation (`README.md` and `README.pt-br.md`) with live demo and license badges.
- **Global `AudioSettingsStore`** under `core/audio/` powered by `@rssbr/state-store@2.0.0` (`localStorage` + cross-tab sync), decoupling `@core/audio` from feature stores.
- **Retro Web Audio synthesizer for River Raid (`RiverRaidAudioService`)** generating authentic Atari-style sound effects (shoot, enemy explosion, refuel arpeggio, throttled low-fuel alert beep, and crash explosion), integrated with the global `AudioSettingsStore`, overlay `Som: ON/OFF` toggle, and `M` shortcut.
- **Persistent River Raid High Score (`RiverRaidSettingsStore`)** using `@rssbr/state-store@2.0.0`, displayed in both the HUD and Game Over overlay, plus keyboard start/retry via `Enter` and automatic button focus.
- **Win condition (`WON`)** in Snake when all cells on the board are filled, with dedicated victory overlay.
- **Comprehensive unit tests** covering `SnakeGameEngineService`, `RiverRaidEngineService`, `RiverRaidSettingsStore`, `ThemeService`, `AudioService`, `AudioSettingsStore`, `SnakeGameSettingsStore`, and `TooltipDirective` DOM cleanup.

### Changed
- **Upgraded Angular to `22.3.4`**, Angular CLI/Build to `22.3.2`, TypeScript to `~6.0.0`, and `@rssbr/state-store` to `^2.0.0` (eliminating all 16 legacy npm audit vulnerabilities).
- **Refactored `RiverRaidEngineService`**:
  - Removed no-op `NgZone` wrappers (application runs fully **Zoneless** on Angular 22 with Signals).
  - Added frame-rate-independent **delta time (`dt`)** normalized to 60 FPS so gameplay speed is consistent on 60Hz, 120Hz, and 144Hz monitors.
  - Replaced `any` in collision detection with a strongly typed `BoundingBox` interface and removed `console.warn` and `F5` forced reload.
- **Unified UI language to PT-BR** across Snake HUD, River Raid HUD/overlay/controls, and the theme selector (`Modo Arcade`, `Modo Escuro`, `Modo Claro`), and enabled distinct card color variants (`snake-card` / `river-raid-card`) on the home dashboard.
- **Optimized Snake grid rendering (`SnakeGridBoard`)** from `O(900 × N)` to `O(1)` per cell using a `computed()` `Set` of occupied coordinates.
- **Modernized Angular components & directives**:
  - Enabled `ChangeDetectionStrategy.OnPush` across all components.
  - Migrated `ThemeService` (`inject(DOCUMENT)` + `effect`), `ArcadeThemeSelector` (`@let` with `state$` + `AsyncPipe`), `ArcadeBackButton` (`output()`), `CardGame` (`input()`), `SnakeGameBoard` (`host` listeners), `RiverRaidHud` (removed `CommonModule`/`*ngIf`), and `TooltipDirective` (`input()`, `host`, `inject()`).
- **Renamed typos across the codebase**: `Snack*` / `Skake*` → `Snake*` (`SnakeGameEngineService`, `SnakeGameSettingsStore`, `SnakeGameState`, `SnakeGameScreenOverlay`, `SnakeGridBoard`) and `RIVER_RIDE_ROUTES` → `RIVER_RAID_ROUTES`.
- **Loaded `Fira Code`, `VT323`, and `Inter` fonts** via `<link>` in `index.html` (with `preconnect`), updated `<html lang="pt-BR">` and `<title>Rodrigo's Arcade</title>`, and removed CSS `@import url(...)` from `styles.scss`.
- Cleaned up `package.json` keywords and regenerated `package-lock.json` pointing exclusively to the public npm registry (`https://registry.npmjs.org/`).

### Fixed
- **Fixed missing `--*-rgb` and `--primary-contrast` CSS custom properties** in `styles.scss` (`inject-palette` now emits RGB channels via `sass:color` for all palette tones, restoring all neon glows, shadows, translucent HUD/overlays, and button contrast colors across all 3 themes).
- **Fixed HTML semantics and accessibility**:
  - Replaced invalid nested `<button>` inside `<a>` in `CardGame` with `<span class="btn-play">`, applied `.locked` / `.card-content` classes properly, and disabled navigation/focus on locked cards.
  - Converted `ArcadeThemeSelector` items to accessible `<button type="button">` with `aria-label`, `aria-pressed`, keyboard focus ring, and removed duplicate native `[title]` tooltips.
  - Added `type="button"` and `aria-pressed` to Snake settings toggles and action buttons.
- **Prevented infinite loop** in Snake `spawnFood()` when no free cells remain on the board.
- **Fixed background interval leak** when navigating away from Snake by calling `stopGame()` in `SnakeGameBoard.ngOnDestroy()`.
- **Fixed `Subscription` leak** in Snake engine by replacing manual RxJS subscriptions with reactive `computed()` signals over `SnakeGameSettingsStore`.
- **Fixed DOM memory leak** in `TooltipDirective` by implementing `OnDestroy` to remove orphaned tooltips from `document.body` and preventing duplicate tooltips.
- **Scoped River Raid keyboard listeners to `RiverRaidBoard`** (`host` bindings) so pressing `Enter` on Home or Snake never starts River Raid in the background.
- **Fixed Signal mutation bugs** in `RiverRaidEngineService` (`shoot()` and `spawnEnemyAt()` previously mutated arrays in place) and ensured `setGameOver()` resets `gameLoopId` and `keysPressed`.
- **Fixed `AudioService.play()`** defensive handling when `HTMLMediaElement.play()` returns `undefined` in test/legacy environments.

### Removed
- Removed unused `ObjectUtils` (`src/app/shared/utils/`) and unused imports (`NgClass`, `RiverRaidControlsHint`, `CommonModule`, `OnDestroy`).

## [0.0.1] - 2026-01-01

### Added
- Initial release of **Rodrigo's Arcade** with **Snake Classic**, **River Raid (Atari Tribute)**, Arcade/Dark/Light theme switcher, audio engine, and retro dashboard.

[Unreleased]: https://github.com/rodrigossbr/rss-arcade/compare/v1.4.0...HEAD
[1.4.0]: https://github.com/rodrigossbr/rss-arcade/compare/v1.2.0...v1.4.0
[1.2.0]: https://github.com/rodrigossbr/rss-arcade/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/rodrigossbr/rss-arcade/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/rodrigossbr/rss-arcade/releases/tag/v1.0.0
[0.0.1]: https://github.com/rodrigossbr/rss-arcade/releases/tag/v0.0.1
