# AGENTS.md — rss-arcade

Stack: Angular 22 (Zoneless), TypeScript 6 (strict), SCSS, Vitest, `@rssbr/state-store`.

## Angular v22+ Rules
- Standalone only; omit `standalone: true` (v20+ default) and omit `changeDetection: ChangeDetectionStrategy.OnPush` (v22+ default).
- Signals first: `signal()`, `computed()`, `linkedSignal()`, `input()`, `output()`, `model()`; update via `set()`/`update()` (no mutation).
- DI/Services: use `inject()`; prefer `@Service` over `@Injectable({ providedIn: 'root' })` for new singletons.
- Templates: `@if`/`@for`/`@switch`, self-closing tags, `class`/`style` bindings (no `ngClass`/`ngStyle`), `NgOptimizedImage` for static non-base64 images, `async` pipe for observables, no `CommonModule`, no globals like `new Date()`.
- Host & Forms: use decorator `host` object (no `@HostBinding`/`@HostListener`); prefer Signal Forms (`@angular/forms/signals`), else Reactive Forms; lazy-load feature routes; implement lifecycle interfaces without empty hooks.
- TypeScript & A11y: strict types, no `any` (use `unknown`), `===`, no `console.log`; WCAG AA (keyboard, focus, contrast, ARIA).
- Use the `angular-cli` MCP (`search_documentation`, `find_examples`, `get_best_practices`) on demand instead of guessing APIs.

## Project Conventions
- Structure: `src/app/{core,features,shared}`; one folder per component, service, store, or directive.
- Selectors: components `app-*` (element, kebab-case); directives `app-*`/`rss-*` (attribute, kebab-case).
- State/Audio/UI: `@rssbr/state-store` for persisted state, `AudioService<T>` (Web Audio) for sound, SCSS theme CSS vars, Zoneless `requestAnimationFrame` delta-time loops.
- Validate after edits: `npm run lint && npm run format:check && npm run test:ci`.
