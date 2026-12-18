# JetBrains AI Rules — rss-arcade

Follow `AGENTS.md` at the repository root as the source of truth for project structure, scripts, and conventions.

## Key Rules (Angular v22+)

- Use strict TypeScript; avoid `any` and `console.log`.
- Place every component, service, store, and directive in its own folder.
- Use standalone components without `standalone: true` and without explicit `changeDetection: ChangeDetectionStrategy.OnPush` (defaults in v20+ / v22+).
- Use Zoneless patterns, signals (`signal`, `computed`, `linkedSignal`), `input()`, `output()`, `model()`, and `inject()`.
- Use `@rssbr/state-store` for persisted state and Web Audio `AudioService<T>` for game audio.
- Put host bindings in the decorator `host` object (no `@HostBinding` / `@HostListener`).
- Prefer `@Service` over `@Injectable({ providedIn: 'root' })` for new singleton services.
- Use native control flow (`@if`, `@for`, `@switch`), self-closing tags, and `class`/`style` bindings instead of `ngClass`/`ngStyle` and `CommonModule`.
- Prefer Signal Forms (`@angular/forms/signals`) for new forms, otherwise Reactive Forms.
- Meet WCAG AA accessibility requirements and validate changes with `npm run lint`, `npm run format:check`, and `npm run test:ci`.
