# Domain modelling: unions, brands, results

Rules: `TYPE-5`…`TYPE-9`.

## A flow is one union

```ts
type Submit =
  | { kind: 'idle' }
  | { kind: 'submitting'; attempt: AttemptId }
  | { kind: 'succeeded'; ticket: TicketRef }
  | { kind: 'failed'; error: SubmitError }      // the server answered no: safe to try again
  | { kind: 'unknown'; attempt: AttemptId };    // sent, answer lost (timeout, app killed): reconcile, never resend

const isLocked = (s: Submit): boolean => s.kind === 'submitting' || s.kind === 'unknown';
```

- Derive every flag from the union, such as button disabled, spinner shown or back allowed. Never store a flag beside it.
- Two overlapping operations, for example a price refresh during a submit, are either members of one union or each one's start is guarded on the other's union. Two independent booleans let both run.
- The `unknown` member exists because of `NET-5`. On it, the screen reads the record's status again; it never repeats the request.

## Exhaustive reads

```ts
function assertNever(value: never): never {
  throw new Error(`Unhandled member: ${JSON.stringify(value)}`);
}

switch (s.kind) {
  case 'idle': return S.confirm;
  case 'submitting': return S.sending;
  case 'succeeded': return S.done;
  case 'failed': return errorText(s.error);
  case 'unknown': return S.checking;
  default: return assertNever(s);
}

const ICON: Record<OrderStatus, IconName> = { open: 'clock', paid: 'check', refunded: 'undo' };
```

- A `Record<Union, X>` table is the shortest exhaustive read: a new status fails to compile until it gets an icon.
- ts-pattern (`match(s).with(…).exhaustive()`) earns its place when a match is nested or covers two values at once. Adopt it through an ADR. A flat `switch` does not need it.

## Typed failures per call, throws for bugs

```ts
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

type ApproveError =
  | { kind: 'refused'; text: string }   // 4xx or a 2xx with succeeded: false; show the server's text
  | { kind: 'no-longer-pending' }
  | { kind: 'network' }
  | { kind: 'timeout' };                // may have happened, so reconcile

export async function approve(cmd: ApproveCommand): Promise<Result<RequestStatus, ApproveError>> { … }
```

- Build `ApproveError` from the app's one typed error (`NET-6`) inside the api function. The screen then switches on `kind` and never parses status codes.
- Throw for what no caller can handle: an impossible member, a missing provider, a broken invariant. Wrapping those in `Err` makes a defect look handled.
- At a library edge, convert to its own failure channel: RTK Query `{ error }`, `createAsyncThunk`'s `rejectWithValue`. The store keeps plain data: the union member, never the `Result` object or an `Error` (`STATE-4`).

## Brands

```ts
declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

export type OrderId = Brand<string, 'OrderId'>;
export function toOrderId(raw: string): OrderId {
  if (raw.trim() === '') throw new Error('empty OrderId');   // a bug at the boundary: the parse already checked
  return raw as OrderId;                                     // the one cast
}
```

- Brand what gets swapped in practice: ids of different entities, money in minor against major units, a local time against a UTC time.
- A brand on outside data is applied by the boundary parse (`TYPE-3`). A route param holding a branded id is a plain string in the param list and is branded where the screen reads it.
- type-fest's `Tagged<string, 'OrderId'>` is the same idea, if the project already uses type-fest.

## Keeping literals

```ts
export const SORTS = [
  { id: 'price', label: S.sortPrice },
  { id: 'duration', label: S.sortDuration },
] as const satisfies readonly { id: string; label: string }[];
export type SortId = (typeof SORTS)[number]['id'];          // 'price' | 'duration', with no second list

function defineFlags<const T extends readonly string[]>(names: T): Record<T[number], boolean> { … }
```

## Smaller tools

- `readonly T[]` and `Readonly<…>` in props and models. An Immer reducer may still write its draft.
- `type NonEmpty<T> = readonly [T, ...T[]]` where "at least one" is a rule, such as an order with its lines. Reading `[0]` then needs no `undefined` check.
- An optional field means "may be absent from the data". It never means "not loaded yet"; that is a union member.
