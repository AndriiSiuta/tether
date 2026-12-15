---
name: type-driven-design
description: Use when designing, planning, writing or reviewing the types of an Angular or Nx change before or while its code is written. That covers a new screen state, an HTTP call and its DTO, a request that can fail in several ways, a submit or payment whose outcome can be unknown, ids that can be swapped, route params and resolver data, a typed reactive form, a value read from storage or a query string, a config table, or a generic helper. Also use when a reviewer finds `as`, `any`, flags that can contradict each other, a hand-copied interface, or an `HttpClient.get<T>` trusted without a parse, and when a team asks about zod, valibot, ts-pattern, neverthrow, Effect or type tests.
---

# Type-driven design

Read `.claude/tether-nx.md` first; where it differs from this file, it wins.

## Overview

Write the types first, then let the compiler lead the code. A change starts by stating the shapes it introduces: the model, the state union, the error union, the route data and the form. Once those types are right, most of the code follows from them, and a wrong line fails to compile instead of failing in the browser. The aim is the one from "parse, don't validate" and "make illegal states unrepresentable". Data from outside is checked once, in the data-access library where it enters. Components and stores then never re-check it.

`typescript-style` (`TS-2`…`TS-12`) covers line-level style. This skill covers the design those lines sit in. Its rules carry the ids `TYPE-1`…`TYPE-12`. A reviewer cites the id, and a project replaces a rule with an `overrides:` line in `.claude/tether-nx.md`.

Start with plain TypeScript. Every rule below can be met without a new dependency. A schema validator or a pattern matcher is adopted through an ADR (`tether-web:writing-adr`), never inside a feature task. See [references/libraries.md](references/libraries.md).

## Rules

| Id | Rule | Why |
|---|---|---|
| `TYPE-1` | Types before code. A plan task or brief that adds a model, a state, an error, route data or a form names its type (the union members, the fields, the brand). The implementer writes those types in the `*.model.ts` (`CMP-2`), and the specs that pin them, before the logic. | The type is the cheapest place to settle a design question. A union member added late means rework in every template and `switch`. |
| `TYPE-2` | One source per shape. A type is derived from the one definition that owns it, never restated by hand. Use `z.infer` or the parse function's return type for a DTO, and `typeof CONST[number]` for a list of values. A form's value type comes from its model (`FORM-1`), and route data from the resolver's `ResolveFn<T>`. | Two hand-kept copies drift silently. A derived type changes with its source. |
| `TYPE-3` | Parse at the boundary. Every value that enters from outside is parsed once into the model, in the data-access service that receives it. That covers an HTTP response, `localStorage` or `sessionStorage`, a query string or route param, a `postMessage` or WebSocket message, and runtime config. `HttpClient.get<T>()` is a claim, not a check: the service parses the body before the value reaches a signal or a store. | A type argument on `HttpClient` is unchecked trust. One parse at the edge removes the shape checks scattered through components. |
| `TYPE-4` | A parse failure never throws into a template. It comes back as the call's typed error, is logged without personal data, and the screen shows its error or empty state. A list parses per item, so one bad row is dropped, not the page. | A backend change must cost one missing row, not a blank screen and an error in the console. |
| `TYPE-5` | State is a discriminated union, and an illegal state cannot be written. A flow with phases (load, submit, pay, issue) is one `kind` union in a signal, never a set of boolean signals and optional fields. A submit whose answer may not come (a timeout on a booking or a payment) has its own `unknown` member, which reconciles instead of retrying. | Flags that can contradict each other produce screens nobody designed. The `unknown` member is what stops a double charge. |
| `TYPE-6` | Every read of a union is exhaustive. Write a `switch` with a `never` default (`TS-10`), a `Record<Union, T>` table, an `@switch` whose `@default` calls a component method that takes `never`, or `.exhaustive()` where the project has adopted ts-pattern. A `default` that quietly handles "the rest" is not allowed on a union. | A new member then fails the build at every place that must handle it. |
| `TYPE-7` | Expected failures are typed per call, and bugs throw. A call that can be declined, refused, not found or invalid returns a union of its own failure kinds, or a `Result`. A broken invariant throws. A signal or a store holds the union member, never an `HttpErrorResponse` or a `Result` object. | A caller can handle a declined card. It cannot handle an undefined read, and wrapping one in `Err` hides it. |
| `TYPE-8` | Ids and units that can be swapped are branded: `OrderId` against `UserId`, minor units against major units. A brand is created in exactly one smart constructor, which is the only place the cast appears. A brand on outside data is applied by the boundary parse (`TYPE-3`). | The compiler then refuses an order id where a user id belongs. A brand cast in many places is only a comment. |
| `TYPE-9` | Values keep their literal types without `as`. Use `as const` for tables and column configs (`TS-5`), `satisfies` to check a shape without widening it, and a `const` type parameter for a helper that must see literals. | `satisfies` checks the shape and keeps the literal. `as` silences the check. |
| `TYPE-10` | Exported functions, service methods and `computed` factories declare their return type. A long inferred contract that other libraries read gets an exported alias in the data-access `models/` folder. | A public contract then stops following the implementation by accident. It also saves checker time across the workspace. |
| `TYPE-11` | Keep the type-level budget. In app code: no type recursion deeper than two levels, no type-level string parsers, no HOTScript or ts-toolbelt, and no union over about a dozen members where a base type and subtypes would do. When `tsc` or `ngc` slows down or reports "excessively deep", flatten the shape or derive it from data. | Puzzle types cost compile time in every affected project and produce errors nobody can read. They are also the first to break on a compiler upgrade. |
| `TYPE-12` | A type that does work has a type test. A derived type, a generic helper with inference, a brand constructor or a union that must stay exhaustive gets a `*.test-d.ts` beside it. Each one holds at least one positive assertion and one `@ts-expect-error` line, and a `typecheck` target that `verify` runs checks it. | A Jest spec checks values, not types. Without a type test, a type that stopped narrowing passes every run. |

## The recipe

| Situation | Write |
|---|---|
| A new HTTP call | A Promise-returning data-access method (`SIG-1`) that reads the body as `unknown`, parses it into the model and throws the call's typed error on failure. The `resource()` loader gets the model or that error. Details in [references/boundaries.md](references/boundaries.md). |
| A screen that loads | The view union from `typescript-style` (`TS-2`), derived by a `computed()` from the resource's status. Never boolean signals. |
| A submit, booking or payment | `idle \| submitting \| succeeded \| failed \| unknown` in one signal. The disabled state and the busy label are `computed` from it (`FORM-4`). See [references/domain-modeling.md](references/domain-modeling.md). |
| A call with several failure kinds | `type ApproveError = { kind: 'refused'; text } \| { kind: 'expired' } \| { kind: 'network' } \| { kind: 'timeout' }`, built from `HttpErrorResponse` in the service. The template switches on `kind` (`TYPE-6`). |
| A 2xx answer with a `succeeded: false` envelope | Parsed as a failure in the service, never read as success by the component. |
| Route params and resolver data | `withComponentInputBinding()` inputs typed by the resolver's `ResolveFn<T>`, and a query param parsed into its brand or union in the resolver or a `computed`. A typed path map stands in for a route registry. See [references/inference.md](references/inference.md). |
| A typed reactive form | `NonNullableFormBuilder` (`FORM-1`) with the controls derived from the model, and the submit value mapped to the API command type by one pure function. |
| Storage or a query string | A versioned shape, parsed on read. An old or broken value falls back to the default. |
| A column config or a list of options | `as const satisfies readonly ColumnDef[]`, with the key union derived from the table (`TYPE-2`, `TYPE-9`). |
| A generic helper | A `const` type parameter if it must keep literals, a declared return type, and a `*.test-d.ts` (`TYPE-12`). See [references/type-tests.md](references/type-tests.md). |

## Before you report a task done

- The types named in the brief exist in the `*.model.ts`, and the logic uses them. No new `any`, `as` outside a constructor, `!`, `@ts-ignore` or `eslint-disable` (`TS-1`).
- Every value from outside enters through one parse (`TYPE-3`), and its failure has a spec that renders the error or empty state (`TYPE-4`).
- Every union read in the diff is exhaustive, in TypeScript and in templates (`TYPE-6`).
- Each new derived type, brand or generic has its `*.test-d.ts`, and the `typecheck` target covers it (`TYPE-12`).

## Common mistakes

- `this.http.get<Order[]>(url)` and the result used as `Order[]`. This is unchecked trust (`TYPE-3`).
- `loading = signal(false)`, `error = signal<string | null>(null)` and `data = signal<Order[]>([])`, which can all be set at once (`TYPE-5`).
- A booking timeout treated as a failure and offered as "Try again". The server may have booked it (`TYPE-5`).
- `@switch (status) { @case ('open') {…} @default { Closed } }`. A new status is shown as Closed (`TYPE-6`).
- `interface OrderDto` in a component file, beside a schema that already infers it (`TYPE-2`, `CMP-2`).
- `id as OrderId` in four files (`TYPE-8`).
- An `HttpErrorResponse` stored in a signal and read in the template (`TYPE-7`).
- A recursive `Paths<T>` to type `form.get('a.b.c')`, with a 40-line error on a typo (`TYPE-11`).
