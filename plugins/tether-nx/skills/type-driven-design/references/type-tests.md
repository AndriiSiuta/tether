# Type tests

Rule: `TYPE-12`.

A Jest spec checks values. With isolated transpilation it does not check types at all, so a type that stops narrowing passes every run. Type tests are files that `tsc` compiles. An assertion that fails is a compile error inside `verify`.

## What gets one

- A derived or generic type other code relies on, such as a path map helper, a `Result` helper, a form value type or a column key union.
- A brand constructor: a raw string must not be accepted where the brand is expected.
- A union that must stay exhaustive, such as a status table.
- Not ordinary functions; their specs already pin the values.

## Without a dependency

```ts
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

type ColumnKeyIsExact = Expect<Equal<ColumnKey, 'price' | 'placedAt'>>;

// @ts-expect-error a raw string is not an OrderId
const notAnId: OrderId = 'ord_1';
```

- `@ts-expect-error` is itself the assertion. If the line ever compiles, `tsc` reports the directive as unused.
- Each library with type tests gets a `typecheck` target that runs `tsc -p <lib>/tsconfig.typetest.json --noEmit`. That tsconfig extends the lib's and includes `**/*.test-d.ts`. Add the target to the `verify` command (`nx affected -t typecheck`), so only touched libraries run it.
- Jest's `testMatch` must not pick up `.test-d.ts`. Check the workspace preset.

## With `expect-type`

If the workspace adopts `expect-type` as a devDependency:

```ts
import { expectTypeOf } from 'expect-type';

expectTypeOf(parseOrder).returns.toEqualTypeOf<Order | undefined>();
expectTypeOf<OrderFormValue>().toEqualTypeOf<{ contact: string; seats: number }>();
```

- `toMatchTypeOf` is deprecated. Use `toExtend` or `toMatchObjectType`.
- `toEqualTypeOf` can fail on intersections that are equal. Flatten the type with a `Simplify` first.

## TypeScript 7

- TypeScript 7 (the native compiler) is the `typescript` package from 7.0. It has no programmatic API yet.
- Angular's compiler and its template language service depend on that API. Keep an Angular workspace on the TypeScript version its Angular release supports. Try `tsc` 7 only as an extra, faster `typecheck` for plain libraries, if the team wants it.
- During any compiler change, run the type tests under both versions. Template-literal inference is where results differ.
