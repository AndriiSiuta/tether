# Boundaries: parse once, where data enters

Rules: `TYPE-3`, `TYPE-4`, with `NET-1`, `NET-6` and `LOG-1` from `react-native-conventions`.

## The boundaries in a React Native app

| Boundary | Where the parse lives | On failure |
|---|---|---|
| HTTP response | Next to the api function: RTK Query `transformResponse`, a `queryFn`, or the plain api function's return | The call's typed error, `{ kind: 'invalid-response', endpoint, issues }`. The screen shows its error state. |
| A 2xx answer whose body says it failed (`succeeded: false`) | The same parse. The envelope is unwrapped there | The call's refused error, carrying the server's text |
| Storage (AsyncStorage, MMKV, secure storage) | The storage wrapper's read | The default value. Log once |
| Deep link and route params from a URL | The linking config or the screen's param read; everything arrives as a string | Treated as no params: the screen's start state |
| Push payload | The notification handler, before routing (`NAV-3`) | Dropped and logged; never thrown |
| Native module result | The JS wrapper of the module (`DEV-1`) | The wrapper's typed error |
| Build-time config (`react-native-config` and similar) | The core config module, once at start-up (`CFG-1`) | Fail loudly in development and CI. A release build must not ship a config that does not parse |

## The api function shape

```ts
// features/orders/api.ts
type OrderDto = { id: string; total_minor: number; placed_at: string; status: string };

export type Order = Readonly<{ id: OrderId; total: Money; placedAt: Date; status: OrderStatus }>;

export function parseOrder(raw: unknown): Order | undefined {
  if (!isRecord(raw) || typeof raw.id !== 'string' || typeof raw.total_minor !== 'number') return undefined;
  const status = parseOrderStatus(raw.status);
  const placedAt = parseIsoDate(raw.placed_at);
  if (status === undefined || placedAt === undefined) return undefined;
  return { id: toOrderId(raw.id), total: minorUnits(raw.total_minor), placedAt, status };
}

export function parseOrders(raw: unknown): readonly Order[] {
  return Array.isArray(raw) ? raw.flatMap(item => parseOrder(item) ?? []) : [];
}
```

- The DTO type stays private to `api.ts`. Screens import `Order`, never `OrderDto` (`TYPE-3`).
- A list parses per item, so one bad row is dropped and the others render (`TYPE-4`). Log the dropped count, not the row.
- With a schema library adopted by ADR, the hand parse becomes `OrderSchema.safeParse(raw)`. `Order` is then `z.output<typeof OrderSchema>` and the wire type is `z.input<…>`, never a second hand-written interface (`TYPE-2`). Validate only the fields the app reads: a strict schema on fields nobody uses breaks on a harmless backend change.

## RTK Query

```ts
getOrder: build.query<Order, OrderId>({
  query: id => `orders/${id}`,
  transformResponse: (raw: unknown, _meta, id) => {
    const order = parseOrder(raw);
    if (order === undefined) throw invalidResponse('orders/get', id); // reaches the hook as `error`
    return order;
  },
}),
```

- `transformResponse` that throws turns into the hook's `error`. A `queryFn` returns `{ error }` instead. Either way the error is the app's typed error (`NET-6`), never a bare `Error` the screen has to guess at.
- The endpoint's generics are the contract. Code reads the result type from `api.endpoints.getOrder.Types.ResultType`; it is never restated (`TYPE-2`).

## A shared helper for any validator

When a schema library is adopted, write one helper against the Standard Schema interface (`StandardSchemaV1` from `@standard-schema/spec`), which Zod, Valibot and ArkType implement. Call sites then do not change if the library does.

```ts
export function parseAt<S extends StandardSchemaV1>(where: string, schema: S, raw: unknown):
  StandardSchemaV1.InferOutput<S> | ParseFailure {
  const result = schema['~standard'].validate(raw);
  if (result instanceof Promise) throw new Error(`${where}: async schema at a sync boundary`); // a bug, so throw (TYPE-7)
  return result.issues === undefined ? result.value : { kind: 'invalid', where, issues: result.issues.map(i => i.message) };
}
```

## Hermes and bundle size

- Avoid validators that compile with `new Function` at run time on Hermes, unless they are precompiled at build time (TypeBox's `Compile`, ArkType without its AOT step). Their speed claims are for V8.
- Published bundle sizes are measured on web bundlers. Measure the Metro bundle before and after on a release build, and record the number in the ADR.
