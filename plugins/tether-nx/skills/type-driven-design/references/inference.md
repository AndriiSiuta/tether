# Inference: one definition, types derived

Rules: `TYPE-2`, `TYPE-9`, `TYPE-10`, `TYPE-11`.

These are the patterns the inference-heavy libraries are built on, applied with what an Angular workspace already has.

| Library pattern | What it does | In an Angular app |
|---|---|---|
| A route tree as the source, with a `Register` interface (TanStack Router) | Declaration merging gives `navigate` and `Link` the exact route union | Angular has no route registry. Keep a typed path map in the feature's routes file and navigate through a helper that takes its keys (below) |
| `queryOptions` (TanStack Query) | The query key carries its data type | A `resource()` whose loader returns the parsed model. The model type flows into `value()` with no generic. With TanStack Query for Angular adopted, `queryOptions` works the same way |
| TanStack Form deep paths | A field name is checked against the model | Typed reactive forms: `NonNullableFormBuilder` with controls derived from the model. `form.controls.address.controls.city` is checked; `form.get('address.city')` is not |
| `typeof appRouter` across the wire (tRPC, Hono, Elysia) | The client imports the server's type, with no codegen | With a TypeScript backend in the monorepo, import its contract types from a shared library. Otherwise generate from OpenAPI and parse at the boundary anyway: generated types are not checked at run time (`TYPE-3`) |
| A schema as a type (Zod, Valibot, TypeBox) | One object gives the validator and the type | The parse function or the schema owns the type, and `z.infer`, or the parse function's return type, is how other code reads it |
| A const definition, with everything inferred from it (abitype, viem) | `as const` data drives every derived type | Column configs, filter chips, options and status labels: one `as const satisfies` table |
| A schema as the table (Drizzle, Kysely) | Row, insert and update types follow the schema | Create, update and view types derived from the model with `Pick`, `Omit` or type-fest's `SetRequired`, `Except` and `Simplify`; never copied |

## A typed path map

```ts
export const ORDER_PATHS = {
  list: () => ['/orders'],
  detail: (id: OrderId) => ['/orders', id],
} as const satisfies Record<string, (...args: never[]) => readonly unknown[]>;

export function goTo<K extends keyof typeof ORDER_PATHS>(
  router: Router,
  key: K,
  ...args: Parameters<(typeof ORDER_PATHS)[K]>
): Promise<boolean> {
  const build = ORDER_PATHS[key] as (...a: Parameters<(typeof ORDER_PATHS)[K]>) => readonly unknown[];
  return router.navigate([...build(...args)]);
}
```

## Resolver data

```ts
export const orderResolver: ResolveFn<Order> = route => inject(OrdersApi).getOrder(toOrderId(route.paramMap.get('id') ?? ''));

export class OrderPage {
  readonly order = input.required<Order>();
}
```

- The input's type is the resolver's `T`, and the route links them by the key name. Keep the key and the input name identical, and give the pair a spec.

## Typed forms

```ts
export function orderForm(fb: NonNullableFormBuilder, order: OrderDraft) {
  return fb.group({
    contact: fb.control(order.contact, Validators.required),
    seats: fb.control(order.seats),
  });
}
export type OrderFormValue = ReturnType<ReturnType<typeof orderForm>['getRawValue']>;
```

- The form's value type is derived, never written next to it (`TYPE-2`). One pure function maps `OrderFormValue` to the API command.

## Budget (`TYPE-11`)

- No recursion deeper than two levels in app types. Deep path types for `form.get` are the usual offender: use the typed `controls` tree instead.
- Prefer `interface X extends A, B` to `A & B & {…}` for object shapes the checker sees often.
- Name a conditional type that is used in several places; written inline, it is evaluated again at every use.
- When a type change slows `nx affected -t typecheck`, compare `tsc --extendedDiagnostics` before and after. Use `--generateTrace` to find the cause; keep traces local because they contain source paths.
- Do not ship HOTScript, ts-toolbelt or type-level string parsers in app code.
