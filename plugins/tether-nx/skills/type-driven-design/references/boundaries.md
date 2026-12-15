# Boundaries: parse once, where data enters

Rules: `TYPE-3`, `TYPE-4`, with `SIG-1` and `NX-2` from `angular-nx-conventions`.

## The boundaries in an Angular app

| Boundary | Where the parse lives | On failure |
|---|---|---|
| HTTP response | The data-access service method that calls `HttpClient` | The call's typed error. The `resource()` exposes it, and the screen shows its error state |
| A 2xx answer whose body says it failed (`succeeded: false`) | The same parse. The envelope is unwrapped there | The call's refused error, carrying the server's text |
| `localStorage`, `sessionStorage`, IndexedDB | The storage service's read | The default value. Log once |
| Route params and query params | The resolver or a `computed` over the bound input; everything arrives as a string | The route's start state, or a redirect from the guard |
| `postMessage`, WebSocket, server-sent events | The service that subscribes | Dropped and logged; never thrown into a template |
| Runtime config (`config.json` loaded at start-up) | An `APP_INITIALIZER` or `provideAppInitializer` | Fail loudly. The app must not start on a config that does not parse |

## The service shape

```ts
export class OrdersApi {
  private readonly http = inject(HttpClient);

  async getOrder(id: OrderId): Promise<Order> {
    const raw = await firstValueFrom(this.http.get<unknown>(`/api/orders/${id}`));
    const order = parseOrder(raw);
    if (order === undefined) {
      throw invalidResponse('orders/get', id);
    }
    return order;
  }
}
```

```ts
export function parseOrder(raw: unknown): Order | undefined {
  if (!isRecord(raw) || typeof raw.id !== 'string' || typeof raw.total_minor !== 'number') {
    return undefined;
  }
  const status = parseOrderStatus(raw.status);
  const placedAt = parseIsoDate(raw.placed_at);
  if (status === undefined || placedAt === undefined) {
    return undefined;
  }
  return { id: toOrderId(raw.id), total: minorUnits(raw.total_minor), placedAt, status };
}
```

- The service asks `HttpClient` for `unknown`, never for `Order`. Writing `get<Order>` would only claim the shape.
- The DTO type stays inside the data-access library. A feature or ui library imports `Order` from the barrel, never the DTO (`NX-5`).
- A list parses per item (`raw.flatMap(item => parseOrder(item) ?? [])`), so one bad row is dropped and the others render (`TYPE-4`).
- With a schema library adopted by ADR, `parseOrder` becomes `OrderSchema.safeParse(raw)`. `Order` is then `z.output<typeof OrderSchema>`, never a second interface (`TYPE-2`). Validate only the fields the app reads.

## A shared helper for any validator

Write one helper in a util library against the Standard Schema interface (`StandardSchemaV1` from `@standard-schema/spec`), which Zod, Valibot and ArkType implement. Call sites then do not change if the library does.

```ts
export function parseAt<S extends StandardSchemaV1>(
  where: string,
  schema: S,
  raw: unknown,
): StandardSchemaV1.InferOutput<S> | ParseFailure {
  const result = schema['~standard'].validate(raw);
  if (result instanceof Promise) {
    throw new Error(`${where}: async schema at a sync boundary`);
  }
  return result.issues === undefined
    ? result.value
    : { kind: 'invalid', where, issues: result.issues.map(issue => issue.message) };
}
```

## Errors from `HttpClient`

Map `HttpErrorResponse` to the call's union in the service: status `0` is `network`, a timeout is `timeout`, and a 4xx with a problem body is `refused` with the server's `detail`. The component never sees `HttpErrorResponse`; it switches on `kind`.
