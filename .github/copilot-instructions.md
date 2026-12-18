# GitHub Copilot Instructions — rss-arcade

Follow the full workspace architecture, scripts, and conventions in `AGENTS.md` at the repository root.

## Core Guidelines (Angular v22+ & TypeScript)

- Keep TypeScript strict; avoid `any` (use `unknown` when uncertain) and prefer type inference when obvious.
- Organize every component, service, store, and directive in its own folder under `core/`, `features/`, or `shared/`.
- Use standalone components without `standalone: true` (default in v20+) and without explicit `changeDetection: ChangeDetectionStrategy.OnPush` (default in v22+).
- Use Zoneless patterns with signals (`signal`, `computed`, `linkedSignal`), `input()`, `output()`, `model()`, and `inject()`.
- Use `@rssbr/state-store` (`StateStoreService`) for persisted client preferences and scores.
- Put host bindings in the decorator `host` object instead of `@HostBinding` / `@HostListener`.
- Prefer `@Service` over `@Injectable({ providedIn: 'root' })` for new singleton services.
- Prefer Signal Forms (`@angular/forms/signals`) for new forms, or Reactive Forms otherwise.
- Use native control flow (`@if`, `@for`, `@switch`), self-closing tags, and `class`/`style` bindings instead of `ngClass`/`ngStyle`.
- Import only the directives/pipes needed instead of `CommonModule`.
- Follow WCAG AA accessibility (keyboard navigation, focus, contrast, ARIA) and ensure `npm run lint`, `npm run format:check`, and `npm run test:ci` pass.
