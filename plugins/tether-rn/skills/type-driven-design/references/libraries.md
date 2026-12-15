# Libraries: what each teaches, and when to adopt it

Plain TypeScript meets every `TYPE-*` rule. A library is adopted through an ADR (`tether-mobile:writing-adr`), which records the bundle size measured on a release build, the Hermes check and the migration path. A new dependency is never added inside a feature task. Statuses are as of December 2026; check them again when the ADR is written.

| Library | What to take even without it | Adopt when | Watch |
|---|---|---|---|
| Zod 4 (`zod`, or `zod/mini` for size) | A schema is the type (`z.infer`); `z.input` for the wire and `z.output` for the model; `.brand()`; `discriminatedUnion` | Many endpoints need parsing and the team knows Zod | Classic is about 5 kB gzip for the core, `zod/mini` about 2 kB. Mini has no default error locale. Do not mix the two in one app |
| Valibot 1 | The same as Zod, with functions instead of methods so unused parts drop out | Bundle size is the main constraint | `pipe` nesting reads long; smaller ecosystem |
| ArkType 3 | How far template-literal types can go: a type-level parser | Rarely in a mobile app | Without its AOT step it validates through `new Function`, a risk on Hermes. ESM only |
| TypeBox 1 | JSON Schema that is a type, useful when the contract is OpenAPI | The backend publishes JSON Schema | Its JIT compiler needs `new Function`. No transforms, so dates and brands stay hand-mapped |
| Standard Schema | One interface over all of the above | Always, as the type of a shared `parseAt` helper | — |
| ts-pattern 5 | Exhaustive matching with narrowing | Nested or two-value matches are common | Slower than `switch`; keep it out of hot list renders |
| neverthrow | `Result` and `ResultAsync` chains | `Result` chaining is noisy in plain TypeScript | Nothing forces a caller to read the `Result`; its lint plugin may lag ESLint majors |
| Effect 4 | Errors, dependencies and effects in the signature (`Effect<A, E, R>`) | A team-wide runtime choice, usually for a backend or a large domain core | High learning cost and a large core. The store keeps plain data, never effects |
| fp-ts | — | Never for new code; it continues as Effect | — |
| type-fest | `Simplify`, `Except`, `SetRequired`, `Tagged`, `ReadonlyDeep`, `Jsonify` | Several of its types would otherwise be written by hand | Current versions need `strict`, TypeScript ≥ 6 and `exactOptionalPropertyTypes`. Pin an older version otherwise |
| expect-type | `expectTypeOf` type tests checked by `tsc` | The project writes more than a handful of type tests | devDependency only |
| HOTScript, ts-toolbelt, type-challenges | How mapped, conditional, `infer` and template-literal types compose | Learning only; never in app code (`TYPE-11`) | — |
| TanStack Router, Query, Form; tRPC; Hono; Elysia | Registry by declaration merging, typed keys, inferred contracts, unbroken builder chains | Not for a React Navigation and RTK Query app; see [inference.md](inference.md) for the same patterns in that stack | — |
