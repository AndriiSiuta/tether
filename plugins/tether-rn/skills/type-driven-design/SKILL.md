---
name: type-driven-design
description: Use when designing, planning, writing or reviewing the types of a React Native change before or while its code is written. That covers a new screen state, an API call and its DTO, a request that can fail in several ways, a submit or payment whose outcome can be unknown, ids that can be swapped, route params, a deep link or push payload, a value read from storage, a config table, or a generic helper. Also use when a reviewer finds `as`, `any`, flags that can contradict each other, a hand-copied type, or a parse that can crash a render, and when a team asks about zod, valibot, ts-pattern, neverthrow, Effect or type tests.
---

# Type-driven design

Read `.claude/tether-rn.md` first; where it differs from this file, it wins.

## Overview

Write the types first, then let the compiler lead the code. A change starts by stating the shapes it introduces: the model, the state union, the error union, the params. Once those types are right, most of the code follows from them, and a wrong line fails to compile instead of failing on a device. The aim is the one from "parse, don't validate" and "make illegal states unrepresentable". Data from outside is checked once, where it enters. Inside the app the types already rule out the bad cases, so nothing has to re-check them.

`typescript-style` covers line-level style: absent values, sort helpers, booleans. This skill covers the design those lines sit in. Its rules carry the ids `TYPE-1`…`TYPE-12`. A reviewer cites the id, and a project replaces a rule with an `overrides:` line in `.claude/tether-rn.md`.

Start with plain TypeScript. Every rule below can be met without a new dependency. A library such as a schema validator or a pattern matcher is adopted through an ADR (`tether-mobile:writing-adr`), never inside a feature task. See [references/libraries.md](references/libraries.md).

## Rules

| Id | Rule | Why |
|---|---|---|
| `TYPE-1` | Types before code. A plan task or brief that adds a model, a state, an error or a param names its type (the union members, the fields, the brand). The implementer writes those types, and the tests that pin them, before the logic. | The type is the cheapest place to settle a design question. A union member added late means rework in every switch. |
| `TYPE-2` | One source per shape. A type is derived from the one definition that owns it, never restated by hand: `z.infer` or the parse function's return type for a DTO, `typeof CONST[number]` for a list of values, `StaticParamList<typeof Stack>` or the navigator's param list for routes, `typeof api.endpoints.x.Types.ResultType` for an RTK Query result. | Two hand-kept copies drift silently. A derived type changes with its source. |
| `TYPE-3` | Parse at the boundary. Every value that enters from outside is parsed once into the feature's model, where it enters. That covers an HTTP response, storage, a deep link, a push payload, a native module result and build-time config. Nothing past that function sees `unknown`, a DTO or `as T` on outside data. | `as T` on a response is unchecked trust. One parse at the edge removes the shape checks scattered through screens. |
| `TYPE-4` | A parse failure never throws into render. It comes back as the call's typed error (`NET-6`), is logged without personal data (`LOG-1`), and the screen shows its error or empty state. A list parses per item, so one bad row is dropped, not the page. | A backend change must cost one missing row, not a red screen. |
| `TYPE-5` | State is a discriminated union, and an illegal state cannot be written. A flow with phases (load, submit, pay, issue) is one `kind` union, never a set of booleans and optional fields. A submit whose answer may not come (a timeout on a booking or a payment) has its own `unknown` member, which reconciles instead of retrying (`NET-5`). | Flags that can contradict each other produce screens nobody designed. The `unknown` member is what stops a double charge. |
| `TYPE-6` | Every read of a union is exhaustive. Write a `switch` with a `never` default, a `Record<Union, T>` table, or `.exhaustive()` where the project has adopted ts-pattern. A `default` that quietly handles "the rest" is not allowed on a union. | A new member then fails the build at every place that must handle it. |
| `TYPE-7` | Expected failures are typed per call, and bugs throw. A call that can be declined, refused, not found or invalid returns a union of its own failure kinds, or a `Result`. A broken invariant throws. Store and Redux values stay plain, serialisable data: no class instances, no `Result` objects, no `Error`s (`STATE-4`). | A caller can handle a declined card. It cannot handle a null dereference, and wrapping one in `Err` hides it. |
| `TYPE-8` | Ids and units that can be swapped are branded: `OrderId` against `UserId`, minor units against major units. A brand is created in exactly one smart constructor, which is the only place the cast appears. A brand on outside data is applied by the boundary parse (`TYPE-3`). | The compiler then refuses an order id where a user id belongs. A brand cast in many places is only a comment. |
| `TYPE-9` | Values keep their literal types without `as`. Use `as const` for tables, `satisfies` to check a shape without widening it, and a `const` type parameter for a helper that must see literals. `as` appears only inside a smart constructor or one typed wrapper (`typescript-style`). | `satisfies` checks the shape and keeps the literal. `as` silences the check. |
| `TYPE-10` | Exported functions, hooks and api functions declare their return type. A long inferred contract that other code reads gets an exported alias, such as `type OfferView = ReturnType<typeof toOfferView>`. | A public contract then stops following the implementation by accident. It also saves checker time and keeps hovers readable. |
| `TYPE-11` | Keep the type-level budget. In app code: no type recursion deeper than two levels, no type-level string parsers, no HOTScript or ts-toolbelt, and no union over about a dozen members where a base type and subtypes would do. When `tsc` slows down or reports "excessively deep", flatten the shape or derive it from data. | Puzzle types cost compile time and produce errors nobody can read. They are also the first to break on a compiler upgrade. |
| `TYPE-12` | A type that does work has a type test. A derived type, a generic helper with inference, a brand constructor or a union that must stay exhaustive gets a `*.test-d.ts` beside it. Each one holds at least one positive assertion and one `// @ts-expect-error` line, and `tsc` checks it inside `verify`. | Jest does not check types (Babel strips them). Without a test, a type that stopped narrowing passes every run. |

## The recipe

| Situation | Write |
|---|---|
| A new API call | A parse function next to the api function (`NET-1`): `unknown` → the feature model, with brands and dates applied. Its failure is part of the call's typed error. Use the RTK Query `transformResponse`, or `queryFn` returning `{ error }`. Details in [references/boundaries.md](references/boundaries.md). |
| A screen that loads | The view union from `typescript-style`. Members come from the query state, never from three booleans. |
| A submit, booking or payment | `idle \| submitting \| succeeded \| failed \| unknown`, the last for "sent, answer lost". The submit lock and the button state are derived from it. See [references/domain-modeling.md](references/domain-modeling.md). |
| A call with several failure kinds | `type ApproveError = { kind: 'refused'; text } \| { kind: 'expired' } \| { kind: 'network' } \| { kind: 'timeout' }`, built from the typed app error. The screen switches on `kind` (`TYPE-6`). |
| A 2xx answer with a `succeeded: false` envelope | Parsed as a failure at the boundary, never read as success by the caller. |
| Route params | Typed by the navigator (`NAV-4`). Use the static API's `StaticParamList`, or a hand-written param list registered once in `declare global { namespace ReactNavigation { interface RootParamList … } }`. Params carry ids (`NAV-1`), and a branded id is parsed from the param where the screen reads it. See [references/inference.md](references/inference.md). |
| A deep link or push payload | A discriminated union on the payload's type field, parsed once. An unknown kind is dropped and logged, never thrown. |
| Storage | A versioned shape (`{ v: 2, … }`), parsed on read. An old or broken value falls back to the default. |
| A config table or a list of options | `as const satisfies Record<Key, Shape>`, with the key union derived from the table (`TYPE-2`, `TYPE-9`). |
| A generic helper | A `const` type parameter if it must keep literals, a declared return type, and a `*.test-d.ts` (`TYPE-12`). See [references/type-tests.md](references/type-tests.md). |

## Before you report a task done

- The types named in the brief exist, and the logic uses them. No new `any`, `as` outside a constructor or wrapper, `!`, `@ts-ignore` or `eslint-disable` (`TS-1`).
- Every value from outside enters through one parse (`TYPE-3`), and its failure has a test that renders the error or empty state (`TYPE-4`).
- Every union read in the diff is exhaustive (`TYPE-6`).
- Each new derived type, brand or generic has its `*.test-d.ts`, and `verify` type-checks it (`TYPE-12`).

## Common mistakes

- `const data = (await client.get(url)).data as Offer[]`. This is unchecked trust; the shape is decided by hope (`TYPE-3`).
- `isLoading`, `isError` and `data` kept side by side, and a screen that renders `data` while `isError` is true (`TYPE-5`).
- A booking timeout treated as a failure and offered as "Try again". The server may have booked it (`TYPE-5`, `NET-5`).
- `switch (status) { case 'open': …; default: return 'Closed' }`. A new status is shown as Closed (`TYPE-6`).
- `interface OfferDto` written beside a schema that already infers it (`TYPE-2`).
- `id as OrderId` in four files (`TYPE-8`).
- `Result` used for a null dereference, or stored in a Redux slice (`TYPE-7`).
- A clever recursive `Paths<T>` type for one form, with a 40-line error on a typo (`TYPE-11`).
- A generic helper "tested" by a Jest case that passes whatever its type says (`TYPE-12`).
