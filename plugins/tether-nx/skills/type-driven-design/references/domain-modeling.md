# Domain modelling: unions, brands, results

Rules: `TYPE-5`…`TYPE-9`.

## A flow is one union in one signal

```ts
export type Submit =
  | { kind: 'idle' }
  | { kind: 'submitting'; attempt: AttemptId }
  | { kind: 'succeeded'; ticket: TicketRef }
  | { kind: 'failed'; error: SubmitError }
  | { kind: 'unknown'; attempt: AttemptId };

export class CheckoutStore {
  readonly submit = signal<Submit>({ kind: 'idle' });
  readonly isLocked = computed(() => {
    const kind = this.submit().kind;
    return kind === 'submitting' || kind === 'unknown';
  });
}
```

- `failed` means the server answered no, so trying again is safe. `unknown` means the request was sent and the answer was lost, so the screen reads the record's status again and never resends.
- Every flag is a `computed` over the union, such as disabled, busy label or back allowed. Never a second signal beside it.
- Two operations that must not overlap, for example a price refresh during a submit, are members of one union, or each one's start is guarded on the other's union.

## Exhaustive reads

```ts
export function assertNever(value: never): never {
  throw new Error(`Unhandled member: ${JSON.stringify(value)}`);
}

export const STATUS_ICON: Record<OrderStatus, IconName> = { open: 'clock', paid: 'check', refunded: 'undo' };
```

In a template, `@switch (submit().kind)` lists every `@case`. Its `@default` calls a component method typed `(value: never) => never`, so a new member fails `strictTemplates`:

```html
@switch (submit().kind) {
  @case ('idle') { <app-confirm-button /> }
  @case ('submitting') { <app-busy /> }
  @case ('succeeded') { <app-ticket /> }
  @case ('failed') { <app-retry /> }
  @case ('unknown') { <app-checking /> }
  @default { {{ unhandled(submit()) }} }
}
```

ts-pattern (`match(s).with(…).exhaustive()`) earns its place when a match is nested or covers two values at once. Adopt it through an ADR.

## Typed failures per call, throws for bugs

```ts
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export type ApproveError =
  | { kind: 'refused'; text: string }
  | { kind: 'no-longer-pending' }
  | { kind: 'network' }
  | { kind: 'timeout' };
```

- The service builds `ApproveError` from `HttpErrorResponse` and from a 2xx `succeeded: false` envelope. The component switches on `kind`.
- Throw for what no caller can handle: an impossible member, a missing provider, a broken invariant. Wrapping those in `Err` makes a defect look handled.
- A `resource()` loader throws the typed error. `resource.error()` then holds it, and a `computed` narrows it for the template. A store holds the union member, never the `Result` object.

## Brands

```ts
declare const brand: unique symbol;
export type Brand<T, B extends string> = T & { readonly [brand]: B };

export type OrderId = Brand<string, 'OrderId'>;
export function toOrderId(raw: string): OrderId {
  if (raw.trim() === '') {
    throw new Error('empty OrderId');
  }
  return raw as OrderId;
}
```

- Brand what gets swapped in practice: ids of different entities, money in minor against major units, local against UTC times.
- A route param or a query param is a string. It is branded in the resolver or the `computed` that reads it.

## Keeping literals

```ts
export const COLUMNS = [
  { key: 'price', label: 'orders.columns.price', sortable: true },
  { key: 'placedAt', label: 'orders.columns.placed', sortable: true },
] as const satisfies readonly ColumnDef<OrderRow>[];
export type ColumnKey = (typeof COLUMNS)[number]['key'];
```

## Smaller tools

- `readonly T[]` for inputs and models (`TS-9`). `input.required<readonly Order[]>()` cannot then be sorted in place.
- `type NonEmpty<T> = readonly [T, ...T[]]` where "at least one" is a rule.
- An optional field means "may be absent from the data". It never means "not loaded yet"; that is a union member.
