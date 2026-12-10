---
name: ng-material
description: Use when a screen uses Angular Material or the CDK (`@angular/material/*`, `mat-form-field`, `mat-table`, `MatDialog`, `mat-icon`, `mat.theme`) — importing a component, a form field and its errors, a table with sort and paging, a dialog, theming with Material 3 tokens, a spec with component harnesses — or when reviewing Material usage. Not for PrimeNG or another component library.
---

# Angular Material

Read `.claude/tether-nx.md` first; where it differs from this file, it wins.

## Overview

Angular Material is the default `ui` of `angular-nx-conventions`. Its components carry their own accessibility, error display and theming; most mistakes come from working around them. Each rule has an id a reviewer cites; a project replaces one with an `overrides:` line. Material's API moves between majors (theming in v19, the button variants in v20): check `package.json` and use the form the installed version's docs show.

## Rules

| Id | Rule | Not |
|---|---|---|
| `MAT-1` | Import the Material module or standalone class each template uses (`MatButtonModule`, `MatFormFieldModule`, `MatInputModule`, `MatTableModule`) in the component's own `imports`. | one shared `MaterialModule` re-exporting the library |
| `MAT-2` | Theme once with the Material 3 Sass API: `@include mat.theme((color: …, typography: …, density: …))` on `html`, component changes with the `mat.<component>-overrides((…))` mixins, and colours in app styles from the system tokens (`var(--mat-sys-primary)`, `var(--mat-sys-surface)`). | `::ng-deep .mat-mdc-button { … }`; selectors on `.mdc-*` or `.mat-mdc-*` internals; hex colours |
| `MAT-3` | A field is `mat-form-field` with `mat-label`, a `matInput` (or `mat-select`, `mat-datepicker` input) bound to a reactive control, and `mat-error` for each error key. `mat-error` already shows on touched-or-submitted and links `aria-describedby`, so it satisfies `FORM-3` without a hand-written error state; a custom rule goes in an `ErrorStateMatcher`. | a `<span class="error">` under the field; `placeholder` as the only label |
| `MAT-4` | A table is `mat-table` with typed `matColumnDef`s and a column list constant. Client-side sort and paging use `MatTableDataSource` with `matSort` and `mat-paginator`; a server-paged table feeds the store's params from `(matSortChange)` and `(page)` and binds the loaded rows as an array. Long lists use `cdk-virtual-scroll-viewport`. | `MatTableDataSource` over a server-paged result; sorting in a template method |
| `MAT-5` | A dialog opens through `inject(MatDialog).open(Component, { data })`; the dialog component reads `inject(MAT_DIALOG_DATA)` typed by a model and closes with a typed result; the opener reads `afterClosed()` once (`firstValueFrom` in a service, or a store method) and maps `undefined` to "dismissed". | a dialog that injects the opener's store to write back; untyped `data: any` |
| `MAT-6` | An icon-only button has `aria-label` (a translation key, `COPY-1`); a decorative `mat-icon` has `aria-hidden="true"`; a status change the user must hear goes through the CDK `LiveAnnouncer`. Focus handling inside overlays is the CDK's; do not replace it. | `mat-icon-button` with only a `mat-icon` inside |
| `MAT-7` | Layout and responsiveness come from CSS (grid, flex, the project's utilities) and the CDK `BreakpointObserver` (`DOM-2`); Material components are not given fixed widths to make a layout fit. | `style="width: 320px"` on `mat-form-field` to line up a row |
| `MAT-8` | Specs drive Material through component harnesses: `TestbedHarnessEnvironment.loader(spectator.fixture)` and `MatInputHarness`, `MatSelectHarness`, `MatButtonHarness`, `MatDialogHarness` (`documentRootLoader` for overlays). Assertions on the screen's own content still use `data-testid` (`JEST-4`). | querying `.mat-mdc-select-panel` or dispatching raw events on Material internals |

## Before and after

```html
<!-- Before -->
<input placeholder="Reference" formControlName="reference" />
@if (form.controls.reference.invalid) { <span class="error">Required</span> }

<!-- After -->
<mat-form-field>
  <mat-label>{{ 'orders.note.reference' | translate }}</mat-label>
  <input matInput formControlName="reference" data-testid="order-reference" />
  <mat-error>{{ 'orders.note.errors.required' | translate }}</mat-error>
</mat-form-field>
```

```ts
it('shows the required error after the field is left empty', async () => {
  const { spectator } = setup();
  const loader = TestbedHarnessEnvironment.loader(spectator.fixture);
  const field = await loader.getHarness(MatFormFieldHarness);
  const input = await loader.getHarness(MatInputHarness);

  await input.blur();

  expect(await field.getTextErrors()).toEqual(['orders.note.errors.required']);
});
```

## Common mistakes

- Overriding a Material component's internals in SCSS after an update moved them; use the overrides mixin or a token.
- Wrapping `mat-form-field` in a custom "input" component that re-implements labels and errors.
- Opening a dialog from a store or a service and reading its result in a component.
