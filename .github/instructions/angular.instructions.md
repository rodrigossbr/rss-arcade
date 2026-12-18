---
applyTo: "**/*.{ts,html,scss,css}"
---

# Angular Best Practices (v22+) — rss-arcade

Refer to `AGENTS.md` for full project structure and validation commands (`npm run lint`, `npm run format:check`, `npm run test:ci`).

## TypeScript & Angular

- Use strict TypeScript; avoid `any` (prefer `unknown`) and avoid `console.log`.
- Place each component, service, store, and directive in its own folder.
- Use standalone components without `standalone: true` and without explicit `changeDetection: ChangeDetectionStrategy.OnPush` (defaults in v20+ / v22+).
- Selectors: components use element `app-*` (`kebab-case`); directives use attribute `app-*` or `rss-*` (`kebab-case`).
- Use signals (`signal`, `computed`, `linkedSignal`) with `set()` / `update()` (no mutation) and `input()`, `output()`, `model()`.
- Declare host bindings in the `host` metadata object instead of `@HostBinding` / `@HostListener`.
- Prefer `class` / `style` bindings over `ngClass` / `ngStyle`, and import only required directives/pipes instead of `CommonModule`.
- Use native control flow (`@if`, `@for`, `@switch`) and self-closing tags where applicable.
- Prefer Signal Forms (`@angular/forms/signals`) for new forms, otherwise Reactive Forms.
- Use `inject()` instead of constructor injection, and prefer `@Service` over `@Injectable({ providedIn: 'root' })` for new singleton services.
- Implement lifecycle interfaces (`OnInit`, `OnDestroy`) and omit empty lifecycle hooks.

## Styling & Accessibility

- Use SCSS theme CSS custom properties and keep styles compliant with Stylelint and Prettier (`printWidth: 100`, `singleQuote: true`).
- Meet WCAG AA standards (keyboard accessibility, focus visibility, ARIA labels, contrast).
