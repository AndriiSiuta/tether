# Why each default rule exists

One reason per id, written so that a reviewer can quote it under a finding and an author can see what the rule protects. A project rule that replaces a default states its own reason in its row or in the ADR the row links to.

| Id | Why | Source |
|---|---|---|
| CON-1 | A `map`/`filter`/`reduce` chain says what it computes. A loop that pushes into an outer variable says how, and leaves an accumulator that any line can change. | Eloquent JavaScript ch. 5, higher-order functions |
| CON-2 | `== null` and `!` hide which absence is legal, and `0` or `''` slips through a truthiness check. A guard named for what it tests, at the edge where the type says `\| undefined`, keeps real zeros real. | TS handbook, narrowing; Effective TypeScript items 32–33 |
| CON-3 | A factory closing over signals has no `this` to rebind and no constructor order to get wrong, and its returned record is the whole public surface. | angular.dev signals guide |
| CON-4 | `inject()` in a field initialiser reads top to bottom and works the same in a component, a store and a function. Constructor parameters tie the class to its DI metadata. | angular.dev dependency injection guide |
| CON-5 | `OnPush` with signal inputs re-renders only when a value changes. A template method runs on every change-detection pass, while a `computed` is memoised. | angular.dev change detection and signals guides |
| CON-6 | A fixed width or height breaks at the next viewport, translation or font size. Flex, grid and spacing let the content decide. | WCAG 1.4.4, 1.4.10 |
| CON-7 | The code already says what it does. A comment that repeats it goes stale first; a business or backend reason is the one thing the code cannot say. | Clean Code ch. 4 |
| CON-8 | A spec that fails without the change proves the change. One that passes either way proves nothing. | Kent Beck, test-driven development |
| CON-9 | A wrapper or a second formatter means two places to fix and two behaviours that drift apart. | the deletion test |
| CON-10 | Function declarations hoist, name themselves in stack traces, and group by concern into one file with one spec. | Google TypeScript style guide |
| CON-11 | A function that reads the clock, randomness or a service gives a different answer on each call: its spec needs fake timers and mocks, and its result cannot be memoised. Pass those values in, keep effects at the edge, and the core is plain data in, plain data out. | Gary Bernhardt, "Functional Core, Imperative Shell"; Scott Wlaschin, moving I/O to the edges |
| CON-12 | Signals and `OnPush` compare by reference. A value sorted or patched in place keeps its reference, so nothing downstream updates, and every other holder of that reference sees the change. | angular.dev signals guide, equality functions; MDN `toSorted` |
| CON-13 | Parsed once at the boundary, the rest of the code can trust its types. Checked again in every component, a DTO's shape leaks into templates, and a backend rename breaks screens instead of one mapper. | Alexis King, "Parse, don't validate" |
| CON-14 | A thrown error is invisible in a signature, so a caller forgets it. A returned union makes the failure part of the type, and an exhaustive check makes handling it a compile error to skip. | Scott Wlaschin, "Designing with types"; railway-oriented programming |
