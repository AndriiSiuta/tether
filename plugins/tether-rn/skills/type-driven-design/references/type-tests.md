# Type tests

Rule: `TYPE-12`.

Jest in a React Native app runs through Babel, which strips types without checking them. A type that stops narrowing therefore passes every Jest run. Type tests are files that `tsc` compiles. An assertion that fails is a compile error inside `verify`.

## What gets one

- A derived or generic type that other code relies on, such as a param-list helper, a `Result` helper or a mapped view type.
- A brand constructor: a raw string must not be accepted where the brand is expected.
- A union that must stay exhaustive, such as a label table or a status icon map.
- Not ordinary functions. Their Jest tests already pin the values.

## Without a dependency

```ts
// src/shared/utils/result.test-d.ts
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

type _ok = Expect<Equal<ReturnType<typeof ok<number>>, Result<number, never>>>;

// @ts-expect-error a raw string is not an OrderId
const _bad: OrderId = 'ord_1';

declare const s: Submit;
// @ts-expect-error 'paid' is not a Submit kind
if (s.kind === 'paid') { /* unreachable */ }
```

- `// @ts-expect-error` is itself the assertion. If the line ever compiles, `tsc` reports the directive as unused. Keep a short reason after it.
- The file must be inside the `tsconfig` that `verify` checks. If the app's `tsconfig` excludes test files, add a `tsconfig.typetest.json` that extends it and includes `**/*.test-d.ts`, and add `tsc -p tsconfig.typetest.json --noEmit` to `verify`.
- Jest's default `testMatch` does not pick up `.test-d.ts`. Check the project's `testMatch` so that Jest does not try to run them.

## With `expect-type`

If the project adopts `expect-type` (the engine behind Vitest's `expectTypeOf`) as a devDependency:

```ts
import { expectTypeOf } from 'expect-type';

expectTypeOf(parseOrder).returns.toEqualTypeOf<Order | undefined>();
expectTypeOf<SortId>().toEqualTypeOf<'price' | 'duration'>();
expectTypeOf(toOrderId).parameter(0).toEqualTypeOf<string>();
```

- `toMatchTypeOf` is deprecated. Use `toExtend` or `toMatchObjectType`.
- `toEqualTypeOf` can fail on intersections that are equal. Flatten the type with a `Simplify` first.
- `tsd` is for published `.d.ts` packages, not for apps.

## TypeScript 7

- TypeScript 7 (the native compiler) is the `typescript` package from 7.0, with 8–12× faster full builds. It has no programmatic API yet, so tools that need one (ts-jest, some lint rules) run on TypeScript 6 through `@typescript/typescript6` in the meantime.
- Its defaults changed: `strict` is on, `types` is empty, and `baseUrl` is an error. Check the app's `tsconfig` before moving.
- During a migration, run the type tests under both compilers. Template-literal inference is where results differ.
