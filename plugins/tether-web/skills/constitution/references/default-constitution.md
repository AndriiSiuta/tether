# Default constitution

In force when a project has no constitution file, and the base a project file is read on top of.

| Id | Rule | Check |
|---|---|---|
| CON-1 | Functional TypeScript: `map`/`filter`/`reduce`/`find`/`some`, spreads, guard clauses. No `for` or `while`, no `push` or index assignment, no `let`. | `for (`, `while (`, `.push(`, `let ` in a non-spec file |
| CON-2 | Absence is handled at the edge: the type carries `\| undefined`, read with `?.`, defaulted with `??`, tested with a named guard (`isNullish`, `isNonNullish`, point-free in `filter(isNonNullish)`). Never an operator comparison against `null` or `undefined`, never `!`. A positive amount is `(n ?? 0) > 0`. | `== null`, `!= null`, `=== undefined`, `typeof … === 'undefined'`, a postfix `!` |
| CON-3 | State lives in a factory function closing over `signal()`s and returning a record of functions, or in a signal store. Never a class with constructor state. | a new `class` that is not a component, directive or pipe |
| CON-4 | `inject()` inside an injection context only: a field initialiser, an `InjectionToken` factory, a store's `withMethods`. Never constructor parameters. | `constructor(private` |
| CON-5 | Components are standalone and `OnPush` with `input()`/`output()`/`computed()`; a template calls no method a `computed` can replace. | `@Input(`, `@Output(`, a method call in a binding |
| CON-6 | No hardcoded width or height on a layout box: flex or grid, padding, margins. An image thumbnail keeps its fixed size. | `w-[`, `h-[`, `w-<n>`, `h-<n>` on a non-image element |
| CON-7 | A comment carries a business or backend reason only, never a description of the code. | a comment restating the next line; JSDoc on an obvious member |
| CON-8 | A spec sits beside every changed behaviour and fails without the change. | a behaviour change with no spec change beside it |
| CON-9 | Reuse before build: an existing service, pipe, dialog, icon or component is extended, never wrapped or duplicated. | a wrapper around an existing service; a second formatter for one value |
| CON-10 | Utils are function declarations grouped by concern, one `<concern>.util.ts` with one spec; private helpers are module-level functions. Models are one type per file. | `export const x = (` for a util; two types in one `.model.ts` |
| CON-11 | A util, a `computed()` and an update callback are pure: the clock, ids, randomness, storage and services come in as parameters, never read inside. Effects live at the edge: services, `resource` loaders, store methods, `effect()`. | `Date.now(`, `new Date()` with no argument, `Math.random(`, `crypto.randomUUID(`, `localStorage`, `inject(` in a `*.util.ts` or inside a `computed(` |
| CON-12 | State changes by replacement: `set`, `update` and `patchState` receive a new value built with spreads, `map`, `filter`, `toSorted`, `toSpliced` or `with`. A value a signal holds is never mutated in place. | `.sort(`, `.splice(`, `.reverse(`, `delete `, `Object.assign(` or a property assignment on a value read from a signal or store |
| CON-13 | Input is parsed once, at the data-access boundary: a mapper or a schema turns a DTO, a route or query param, or a stored value into a domain model. Feature and ui code never import a DTO type, and no response is cast to a model. | a DTO type imported in a feature or ui library; `as <Model>` on a response; `JSON.parse(` outside data-access |
| CON-14 | An expected failure is a value: a util that can fail on valid input returns a discriminated union (`{ ok: true; value: T } \| { ok: false; error: E }`) the caller handles with an exhaustive check. `throw` is for broken invariants only. | `throw ` in a `*.util.ts`; a `try`/`catch` around a util call |

## Before and after

```ts
// Before: CON-1, CON-2, CON-10
export const overdueTotal = (invoices: Invoice[]) => {
  let total = 0;
  for (const invoice of invoices) {
    if (invoice.paidAt == null) total += invoice.amount!;
  }
  return total;
};

// After
export function overdueTotal(invoices: readonly Invoice[]): number {
  return invoices
    .filter((invoice) => isNullish(invoice.paidAt))
    .reduce((sum, invoice) => sum + (invoice.amount ?? 0), 0);
}
```

```ts
// Before: CON-11, CON-12, CON-14
export function markOverdue(store: InvoicesStore): void {
  const invoices = store.invoices();
  invoices.forEach((invoice) => {
    if (new Date(invoice.dueAt).getTime() < Date.now()) invoice.status = 'overdue';
  });
  store.invoices.set(invoices);
}

// After
export function withOverdue(invoices: readonly Invoice[], now: number): readonly Invoice[] {
  return invoices.map((invoice) =>
    Date.parse(invoice.dueAt) < now ? { ...invoice, status: 'overdue' } : invoice,
  );
}

export function parseAmount(text: string): ParseResult<number> {
  const amount = Number(text);
  return Number.isFinite(amount) ? { ok: true, value: amount } : { ok: false, error: 'not-a-number' };
}
```

The store method is the edge: `markOverdue() { patchState(store, (s) => ({ invoices: withOverdue(s.invoices, Date.now()) })); }`.
