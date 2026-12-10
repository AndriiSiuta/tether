---
name: ng-primeng
description: Use when a screen uses PrimeNG components (`primeng/*`, `p-table`, `p-dialog`, `p-select`, `p-button`, `providePrimeNG`) — importing a component, a large or server-paged table, a dialog, toast or confirmation, a PrimeNG input in a form, restyling a component, theming with presets and design tokens, a spec that renders PrimeNG — or when reviewing PrimeNG usage. Not for Angular Material, Spartan or another component library.
license: MIT
metadata:
  author: alfredoperez
  version: "1.2.0"
---

# Angular PrimeNG Best Practices

Read `.claude/tether-nx.md` first; where it differs from this file, it wins.

PrimeNG rules for component imports, table performance, and theming. The incorrect and correct example for each rule is in [AGENTS.md](AGENTS.md).

## When to Apply

- Importing PrimeNG standalone components
- Configuring tables with server-side pagination or virtual scrolling
- Setting up Aura/Lara themes with design tokens

## Rules

| Rule | Impact | Description |
|------|--------|-------------|
| Tree-Shake PrimeNG Imports | MEDIUM | Standalone component imports for smaller bundles |
| Use PrimeNG Table with Lazy Loading | HIGH | Server-side pagination for large datasets |
| Use PrimeNG Theme System | MEDIUM | Design tokens via providePrimeNG instead of CSS overrides |

## Rules this plugin adds

These rows are original to tether-nx, not upstream. Each has an id a reviewer cites; a project replaces one with an `overrides:` line in `.claude/tether-nx.md`. Component names follow PrimeNG 18 and later (`p-select`, `p-datepicker`, `p-toggleswitch`, `p-popover`, `p-drawer`); where an API moved between majors, use the form the installed version's docs show and check `package.json` before writing it.

| Id | Rule | Not |
|---|---|---|
| `PNG-1` | Import the component class each template uses (`Button`, `Select`, `TableModule` where only a module exists) in the standalone component's `imports`. | a shared `PrimeNgModule` barrel re-exporting everything |
| `PNG-2` | A table over more than a screenful of rows is lazy (`[lazy]="true"`, `(onLazyLoad)` feeding the store's params, `[totalRecords]`) or virtual (`[virtualScroll]`, `[virtualScrollItemSize]`, `scrollHeight`), and always has `dataKey`. Sorting and filtering a lazy table happen on the server. | sorting and paging 5,000 rows in the browser; a table without `dataKey` |
| `PNG-3` | A component is not restyled: no `::ng-deep`, no `!important`, no `styleClass` or `class` that changes a button's padding, border, font or size. Look changes go through the preset (`definePreset`), component design tokens, or pass-through (`pt`) attributes. Layout around the component is Tailwind. | `::ng-deep .p-button { padding: 0 }`; a `p-tag` forced to another colour with `!important` |
| `PNG-4` | Theme once in the app: `providePrimeNG({ theme: { preset, options } })` with a preset built by `definePreset` on Aura or Lara. With Tailwind, set `cssLayer` so utilities can win over PrimeNG styles, and map PrimeNG tokens to the Tailwind colour tokens the project names. | a second theme stylesheet; hex colours in component SCSS |
| `PNG-5` | Overlay services are provided where they are used: `DialogService` in the providers of the component that opens a dynamic dialog, `MessageService` and `ConfirmationService` at the app or route level next to one `<p-toast>` and `<p-confirmdialog>` host. A dialog result is read once, from the dialog ref's close event, and mapped to a domain value. | `DialogService` in `providedIn: 'root'` code; a toast host per screen |
| `PNG-6` | A PrimeNG input in a form binds through `formControlName` or `[formControl]` (they are `ControlValueAccessor`s); its label, error and `aria-describedby` follow `FORM-3`. A `p-select` gets `optionLabel` and `optionValue` from a typed option list, not a mapped `any[]`. | `[(ngModel)]` beside a reactive form; `[options]="items as any"` |
| `PNG-7` | Every icon-only `p-button` has `ariaLabel` (a translation key, `COPY-1`); a `p-dialog` has a `header` or `ariaLabelledBy`; a custom template keeps the component's keyboard handling. | a trash-can button a screen reader reads as "button" |
| `PNG-8` | A spec renders the real PrimeNG component (it is a light child, `JEST-8`) and queries the project's own `data-testid`s, never PrimeNG's internal class names (`.p-select-option`). An overlay rendered to `body` is queried from `document`. A component that needs `@angular/animations` in the installed version gets `provideNoopAnimations()` in the spec. | `spectator.query('.p-datatable-tbody tr')` |

