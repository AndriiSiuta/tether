# Inference: one definition, types derived

Rules: `TYPE-2`, `TYPE-9`, `TYPE-10`, `TYPE-11`.

These are the patterns the inference-heavy libraries are built on, applied with the tools a React Native app already has.

| Library pattern | What it does | In a React Native app |
|---|---|---|
| A route tree as the source, with a `Register` interface (TanStack Router) | Declaration merging gives global `navigate` and `Link` the exact route union | React Navigation's `declare global { namespace ReactNavigation { interface RootParamList … } }`. With the static API, `type RootParamList = StaticParamList<typeof RootStack>` is derived, never written |
| `queryOptions` (TanStack Query) | The query key carries its data type, so reads infer without generics | RTK Query endpoints: `build.query<Result, Arg>`, and the result read from `api.endpoints.x.Types.ResultType` |
| `typeof appRouter` across the wire (tRPC, Hono, Elysia) | The client imports the server's type, with no codegen | With a TypeScript backend in the same repo, import its contract types. Otherwise generate from OpenAPI and parse at the boundary anyway: generated types are not checked at run time (`TYPE-3`) |
| A schema as a type (Zod, Valibot, TypeBox) | One object gives the validator and the type | The parse function or the schema owns the type, and `z.infer`, or the parse function's return type, is how other code reads it |
| A const definition, with everything inferred from it (abitype, viem) | `as const` data drives every derived type | Option lists, sort keys, filter chips, feature flags and status labels: one `as const satisfies` table |
| A schema as the table (Drizzle, Kysely) | Row, insert and update types follow the schema | Create, update and view types derived from the model with `Pick`, `Omit` or type-fest's `SetRequired`, `Except` and `Simplify`; never copied |

## Navigation

```ts
// static API
const RootStack = createNativeStackNavigator({ screens: { Home, Order: { screen: OrderScreen } } });
type RootStackParamList = StaticParamList<typeof RootStack>;
declare global { namespace ReactNavigation { interface RootParamList extends RootStackParamList {} } }

// screen
type Props = StaticScreenProps<{ orderId: string }>;   // a string on the wire (NAV-1); branded where it is read
```

- `navigation: any` or `useNavigation<any>()` throws away the registry (`NAV-4`).
- A dynamic-API app keeps one `ParamList` per navigator and registers the root one the same way.

## Builders keep their chain

A type that accumulates through a builder is lost when the chain is broken into separate statements. That includes RTK Query `injectEndpoints`, `createSlice` with its `extraReducers` builder, and a Hono-style app.

```ts
export const ordersApi = baseApi.injectEndpoints({
  endpoints: build => ({ getOrder: build.query<Order, OrderId>({ … }), listOrders: build.query<readonly Order[], void>({ … }) }),
});
export const { useGetOrderQuery, useListOrdersQuery } = ordersApi;   // hook names and types inferred
```

## Budget (`TYPE-11`)

- No recursion deeper than two levels in app types. A deep path type for forms is the usual offender: keep form models flat instead.
- Prefer `interface X extends A, B` to `A & B & {…}` for object shapes the checker sees often. Interface relations are cached.
- Name a conditional type that is used in several places; written inline, it is evaluated again at every use.
- When a type change slows the build, compare `tsc --extendedDiagnostics` (check time, instantiations) before and after. Use `--generateTrace` to find the cause. A trace contains source paths, so keep it local.
- Do not ship HOTScript, ts-toolbelt or type-level string parsers in app code. TypeScript 7 changed template-literal inference, and string-level type tricks are the first to break.
