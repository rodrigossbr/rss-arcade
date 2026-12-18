# AGENTS.md — rss-arcade

You are an expert in TypeScript, Angular v22+, and scalable web application development. Follow the project conventions and official Angular best practices below when reading, generating, or modifying code in this repository.

## Project Overview

**RSS Arcade** is a collection of retro arcade games (Snake Classic and River Raid) built with **Angular 22** (Zoneless), **TypeScript 6**, **SCSS**, **Vitest**, and **@rssbr/state-store** for persisted preferences/high scores.

### Architecture

```text
src/app/
├── core/
│   ├── audio/             # Base AudioService<T> (Web Audio API synth) and AudioSettingsStore
│   ├── models/            # Shared domain types
│   └── theme/             # ThemeService (persisted via @rssbr/state-store) and theme models
├── features/
│   ├── home/              # Arcade dashboard page and game cards
│   ├── river-raid/        # Delta-time game engine, audio service, settings store, components, page
│   └── snake-game/        # Grid game engine, audio service, settings store, components, page
└── shared/
    ├── buttons/           # Reusable buttons (back button, theme selector)
    └── directives/        # Reusable directives (tooltip)
```

### Project-Specific Conventions

- **One folder per component, service, store, or directive** (e.g., `services/audio/snake-audio.service.ts`, `stores/audio-settings/audio-settings.store.ts`).
- **Zoneless Angular**: do not rely on `NgZone`; use signals, `requestAnimationFrame` with delta-time for game loops, and reactive state.
- **Persistence**: use `@rssbr/state-store` (`StateStoreService`) for persisted client state (themes, audio mute, high scores, settings).
- **Selectors** (enforced by ESLint):
  - Components: element selector, prefix `app`, `kebab-case`.
  - Directives: attribute selector, prefix `app` or `rss`, `kebab-case`.
- **Styling**: SCSS with theme CSS variables; must pass `stylelint` (`stylelint-config-standard-scss`).
- **Formatting**: Prettier (`printWidth: 100`, `singleQuote: true`).
- **Console**: avoid `console.log`; only `console.warn` and `console.error` are allowed.

### Commands

```bash
npm start                 # Dev server (ng serve --open)
npm run build             # Production build
npm run lint              # ESLint (ng lint) + Stylelint
npm run format:check      # Prettier check
npm run test:ci           # Vitest single run with coverage
```

Always run `npm run lint`, `npm run format:check`, and `npm run test:ci` after making code changes.

---

## TypeScript Best Practices

- Use strict type checking.
- Prefer type inference when the type is obvious.
- Avoid `any`; use `unknown` when the type is uncertain.
- Use `===` / `!==` (`eqeqeq`).

## Angular Best Practices (v22+)

- Always use standalone components over `NgModules`.
- Do NOT set `standalone: true` inside Angular decorators (default in Angular v20+).
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly (`OnPush` is the default in Angular v22+).
- Use signals for local and shared reactive state; use `computed()` for derived state and `linkedSignal()` when derived state must stay synchronized.
- Keep state transformations pure and predictable; use `set()` or `update()` instead of mutating signal values.
- Implement lazy loading for feature routes.
- Do NOT use `@HostBinding` or `@HostListener` decorators; declare host bindings in the `host` object of `@Component` or `@Directive`.
- Use `NgOptimizedImage` for static images (not for inline base64 images).
- Use `input()`, `output()`, and `model()` functions instead of `@Input()` / `@Output()` decorators.
- Prefer Signal Forms (`@angular/forms/signals`) for new forms; otherwise use Reactive Forms over Template-driven Forms.
- Use `class` and `style` bindings instead of `ngClass` and `ngStyle`.
- Do NOT import `CommonModule`; import only the specific directives and pipes used by the template.
- Keep external template and style paths relative to the component TypeScript file.
- Use native control flow (`@if`, `@for`, `@switch`), self-closing tags for empty elements, and `async` pipe for observables.
- Do not assume browser globals like `new Date()` are available inside templates.
- Design services around a single responsibility and use `inject()` instead of constructor injection.
- Prefer the `@Service` decorator over `@Injectable({ providedIn: 'root' })` for new singleton services (Angular v22+).
- Implement explicit lifecycle interfaces (e.g., `OnInit`, `OnDestroy`) and avoid empty lifecycle methods.

## Accessibility Requirements

- Follow WCAG AA minimums, including focus management, color contrast, keyboard navigation, and ARIA attributes.
- Ensure all interactive controls have accessible names and pass Angular ESLint accessibility rules.
