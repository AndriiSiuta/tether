# Changelog

All notable changes to the `tether` marketplace and its plugins. Versions follow the plugins' `version` fields; tags cover the whole repository.

## v0.12.0

Type-driven design reaches every tether-web agent that writes, checks or reviews TypeScript.

### tether-web 0.8.0
- `implementer-mechanical` preloads `type-driven-design`: the types it writes hold `TYPE-1`…`TYPE-12`, and a brief whose verbatim code breaks one is `Blocked:` with the id.
- `code-reviewer` preloads `type-driven-design` and adds a types pass to its correctness hunt: an unparsed boundary, a parse failure that reaches the template, a non-exhaustive read over a union, an `as` cast that hides a wrong shape.
- `plan-validator` preloads `type-driven-design` and adds a `types` check: no task asks for what a `TYPE-<n>` id forbids.

## v0.11.0

Type-driven design for React Native and Angular.

### tether-rn 0.3.0, tether-nx 0.7.0
- New skill `type-driven-design` in both plugins, with rule ids `TYPE-1`…`TYPE-12`: types before code, one source per shape, parse once at every boundary (an HTTP response, storage, a deep link or push, a native module, config), parse failures that never reach render, flows as discriminated unions with an `unknown` outcome for a lost submit answer, exhaustive reads, typed failures per call with throws for bugs, branded ids and units, `satisfies` and `const` type parameters instead of `as`, declared return types, a type-level budget and `*.test-d.ts` type tests. References cover boundaries, domain modelling, inference patterns from TanStack, tRPC, Hono, Elysia, Zod, Valibot, ArkType, TypeBox, Effect, ts-pattern, neverthrow, type-fest and abitype, and when to adopt each library through an ADR.

### tether-mobile 0.3.0, tether-web 0.7.0
- `implementer`, `planner` and `conventions-reviewer` preload `type-driven-design`; the conventions reviewer checks `TYPE-1`…`TYPE-12` on the touched TypeScript files.

### Repository
- The rule-id tests know the `TYPE` family, and the neutrality check allows the `@typescript` and `@standard-schema` scopes.

## v0.10.0

Lessons from the first full run of the mobile workflow on a bare React Native app.

### tether-rn 0.2.0
- `NET-4`: a long call (a search, a booking, a payment) passes its own timeout, and a timeout reaches the caller as an error it can tell apart from a server answer and from no network.
- `NET-5`: a request that creates or charges something is never sent twice by the client on its own (session-refresh replay after a 401, retry, offline queue) without an idempotency key.
- `NET-6`: every failure reaches the caller as one typed app error with the status, the server's code and its user-facing `detail`; an already-typed error is never rewrapped as a generic one.
- `DEV-3`: a WebView showing a third-party page (hosted payment or sign-in) has an origin allow-list, checks `onMessage` origin and shape, and never gets the app's token.
- `CMP-3` is deprecated in favour of `CMP-6`. `CMP-3` banned every comment, while the default constitution's `CON-7` allows a business or backend reason, so implementers got two answers.

### tether-mobile 0.2.0
- `planner` and `spec-writer` place utils as `<concern>.util.ts` files of function declarations (`CON-10`), checking the spec's placement against the constitution. In the run, a one-function-per-file plan passed planning and failed only at the conventions review.
- `code-reviewer` checks two new pairings: request-wrapper changes (replay after 401, the error `catch`, callers that read the error) and WebViews with third-party pages.
- `conventions-reviewer` checks `NET-4`…`NET-6`, `DEV-3` and `CMP-6`.
- `implementer` and `implementer-mechanical` cite `CMP-6` and the new network rules.
- `testing-jest-rntl`: rows for "now", the device time zone (pin `TZ` in a Jest `globalSetup`; never skip a case by machine zone), cases pasted from a reference with `toEqual`, and testing a request wrapper through a mocked adapter.
- README: "Check that it loaded", because an `enabledPlugins` entry without an install loads nothing and plugins load only from the session's working directory. Also how to run a multi-task wave in separate worktrees with a symlinked `node_modules` and cherry-pick afterwards.

### Repository
- `test/rule-ids-mobile.test.mjs`: every rule id a `tether-rn` or `tether-mobile` agent or skill cites must be defined, and a deprecated id must not be cited. The existing rule-id test covered only the web plugins.

## v0.9.0

### tether-nx 0.6.0
- `FORM-5`: Signal Forms where the rules file chooses them (schema rules, `[formField]`, `[formRoot]`, `submit()`), with a worked example; `FORM-1` no longer calls them experimental (angular.dev lists them stable from v22).

### tether-web 0.6.0
- `conventions-reviewer` and `implementer` load every on-demand skill (zoneless, SSR, upgrade, PrimeNG, Material, e2e) on concrete triggers: imports, APIs and files, not areas.
- `implementer` checks the triggers before it writes code; it no longer calls its preloaded skills the whole rule set. Its `ng-i18n` load went from 1 of 3 runs to 3 of 3.
- `tailwind-tokens`: Tailwind 4 (`@theme`, `@config`, the renamed utilities, `npx @tailwindcss/upgrade`); `TW-11` covers class strings built in TypeScript, and the reviewer checks them.
- `testing-jest-spectator`: `references/vitest.md` with the Jest-to-Vitest mapping and a spec on `@ngneat/spectator/vitest` (published from 19.6).
- `testing-playwright-e2e`: a standalone suite run against a deployed environment, and the `@nx/playwright` configuration options read from the 24.1 schema.
- README: Team setup, with a team rules file template.
- Nine new eval cases: six rule cases (`SSR-1`, `UPG-3`, `E2E-7`, `PNG-3`, `MAT-3`, `TS-10`), a clean counterpart and two implementer skill-loading cases. Pass rates are in the README.

### tether-mobile 0.1.1
- The first two eval cases (`STATE-5` and a clean component), both 3 of 3.

### Folded in from the unreleased v0.8.2
- `conventions-reviewer` and `implementer` load `tether-nx:ng-i18n` on concrete triggers: a translation key or pipe, `$localize`, an `i18n` attribute, a count shown with a singular or plural word, or a date, number or currency shown to the user. "When it touches copy" was too vague. The reviewer filed a ternary plural under `COPY-1`, never loaded the skill, and the `plural-in-code` case failed 3 of 3. It now passes 3 of 3.
- README: measured pass rates. All eight `rules` cases passed 3 of 3.

### Repository
- README: new Upgrade section. It covers moving the `extraKnownMarketplaces` pin first, adding the marketplace again when Claude Code drops it after the pin changes, updating every scope and project install, and removing a project install that will not update.

## v0.8.1

### tether-web 0.5.1
- `tailwind-tokens` adds `TW-11`: one class per property for a state. A fixed colour class next to a conditional one on the same element (`class="text-ui-high-emphasis" [class.text-ui-error]="invalid"`) resolves by stylesheet order, so the error colour can lose and never show. A real restyle shipped this bug, and its e2e suite was the only thing that noticed. The conventions-reviewer now checks `TW-1`…`TW-11`.
- `testing-playwright-e2e` adds `E2E-7`: assert a state by what defines it (`aria-invalid`, the message, `toBeDisabled()`, the component's state class). Compare a computed colour only when the colour is the requirement, and then against one constant named after the design token. Literal `rgb(...)` values copied into specs broke on that same restyle.
- New eval case `conventions-reviewer-flags-colour-clash` (tag `rules`) replays the bug; it passed 3 of 3 runs.

## v0.8.0

### tether-nx 0.5.0
- New skills from the current angular.dev and nx.dev docs: `ng-zoneless` (`ZL-1`…`ZL-6`; zoneless is the default from Angular 21), `ng-ssr-hydration` (`SSR-1`…`SSR-7`), `ng-i18n` (`I18N-1`…`I18N-6`, built-in i18n or a runtime library) and `ng-upgrade` (`UPG-1`…`UPG-6`, `nx migrate` one major at a time, schematic migrations one per commit).

### tether-web 0.5.0
- New skill `testing-playwright-e2e` (`E2E-1`…`E2E-6`). `testing-jest-spectator` gains a Vitest section, since new Angular 21 projects default to Vitest.
- Seven eval cases tagged `rules`, one per rule family the earlier cases never exercised: `DOM-1`, `SEC-1`, `TW-3`/`CON-6`, `JEST-10`, `FORM-1`, `ZL-2` and `I18N-3`. Each feeds the conventions-reviewer a diff that breaks exactly that rule. The last two also check that the reviewer loads `ng-zoneless` and `ng-i18n` on its own.
- `conventions-reviewer` and `planner` gain the `Skill` tool. Both were told to load skills on demand, but their `tools:` allowlist left out `Skill`, so they could not. The new `ZL-2` and `I18N-3` eval cases failed on this until the fix.
- The `plan-validator-dispatches-complete-plan` fixture had two real defects the validator found: a `data-testid` no decision named, and `resource` params that are `undefined` for "All", which skips the loader. Both are fixed in the spec and the plan.
- The implementer and conventions-reviewer load the new skills when a change touches their area, and the reviewer reports their ids; the planner loads `ng-upgrade` for an upgrade and the e2e skill for an e2e test.

### Repository
- New test `test/agent-skill-tool.test.mjs`: any agent whose body says to load a skill on demand must list `Skill` in its `tools:` allowlist, so the missing-`Skill` gap above cannot come back silently.

## v0.7.0

### tether-web 0.4.0
- Breaking: `pr-creator` stops with `Blocked:` unless its brief says the owner reviewed the branch; add that line to the dispatch.
- The README status line follows the manifest.
- `investigator` swaps its `tools:` allowlist for `disallowedTools: Write, Edit, NotebookEdit`. The allowlist dropped the session's MCP tools, so the agent could not call the tracker or design tool its own steps name. It also passes the rules file's design-tool facts to its design subagent and sweeps `mocks/` and `testing/` folders.
- `planner` orders each task seam → failing spec → implement → verify → commit, which matches the implementers' red-first step. Its self-review checks `data-testid`s and preview fixture variants. With `amendSpec: false` in the rules file, it stops and reports a missing decision instead of amending the spec.
- `implementer` loads `ng-signalstore`, `ng-performance`, `ng-primeng` or `ng-accessibility` when the task touches their area. Both implementers ask before regenerating a generated API client and run the rules file's new `check` command after `verify`. `implementer-mechanical` holds every line it writes to the constitution.
- `conventions-reviewer` checks each prohibition among the rules files' `facts` as a `FACT-W<n>` or `FACT-N<n>` row, loads `ng-signalstore` and `ng-primeng` when the diff touches them, and with `reviewBar: whole-file` judges every line of a touched file.
- `pr-creator` stops unless the brief confirms the owner reviewed the branch, and keeps an Azure DevOps body under its 4000-character limit.
- `testing-jest-spectator` adds `JEST-12`: every kind of a view union has its own `it`.
- New skill `fixing-bugs`: a defect goes investigator → reproduce → a one-task bug brief whose `D1` is the behaviour after the fix → implementer with the red test at the layer of the cause → reviewers → follow-ups for siblings with the same cause.
- Three eval cases with a clean input, one beside each case that expects a failure: `conventions-reviewer-passes-clean-change`, `code-reviewer-passes-complete-change` and `plan-validator-dispatches-complete-plan` expect `Verdict: pass` or `Verdict: Dispatch` and no failing row, so an agent that always fails or always revises no longer passes the suite. They carry the `clean` tag.
- `testing-jest-spectator` adds `JEST-10`, one `setup()` per spec with fresh mocks and no describe-level state (SIFERS), and `JEST-11`, stubbing `IntersectionObserver` and scroll methods in jsdom and asserting the call; recipes §8 now uses `setup()` and §11 is new.
- `tailwind-tokens` rows are rules `TW-1`…`TW-10` and `testing-jest-spectator` has rules `JEST-1`…`JEST-11`. `conventions-reviewer` preloads both skills and checks `TS-2`…`TS-12`, `TW-*` and `JEST-*` on the touched `.ts` files, templates and specs, so a Tailwind or spec problem becomes a table row with an id a PR comment can cite. `implementer` preloads `tailwind-tokens`. Overrides for the new ids go in `.claude/tether-nx.md` with the others.

### tether-nx 0.4.0
- `typescript-style` recipe rows are rules `TS-2`…`TS-12`, next to `TS-1`.
- `angular-nx-conventions` gains `DOM-1`…`DOM-4`: no layout read in a handler, effect or signal path; visibility, size and breakpoints from observers; scrolling with a known target; an unavoidable measurement in `afterRenderEffect` phases. `references/dom-layout.md` shows a scroll spy, a width switch and a popover before and after. `SIG-3` adds that a component `subscribe` goes through `takeUntilDestroyed()`.
- `angular-nx-conventions` gains `FORM-1`…`FORM-4` (typed reactive forms, pure validators, labelled controls with announced errors, one submit path through a mapper) and `SEC-1`…`SEC-4` (no `bypassSecurityTrust*` on outside values, HTML only through sanitized bindings, URLs bound not concatenated, no secrets in the bundle or `localStorage`), with `references/forms.md` and `references/template-security.md`. The `conventions-reviewer` checks both families.
- New skill `ng-material`: Angular Material and the CDK as rules `MAT-1`…`MAT-8` (per-component imports, Material 3 theming through `mat.theme`, override mixins and system tokens, `mat-form-field` with `mat-error`, tables, typed dialogs, icon labels and `LiveAnnouncer`, CSS layout, specs through component harnesses). Until now the default `ui` had no skill.
- `ng-primeng` gains original rules `PNG-1`…`PNG-8`: per-component imports, lazy or virtual tables with `dataKey`, no restyling outside presets, tokens and pass-through, one theme with Tailwind CSS layers, overlay services where used, PrimeNG inputs in reactive forms, labels on icon buttons and dialogs, and specs that query `data-testid`s and not PrimeNG internals. `NOTICE` records the addition.
- `ng-signalstore` injects a store's dependencies at the top of the `withMethods` body instead of as default parameters, in the rule and in both examples; `NOTICE` records the change.
- The README's harness example and the `angular-nx-conventions` done-when list carry the `Red:` report field the implementers already write.

### Repository
- `test/rule-ids.test.mjs` fails when a `tether-web` agent cites a rule id no `tether-nx` or `tether-web` skill defines, ranges such as `TS-2`…`TS-12` included.

## v0.6.0

### tether-web 0.3.0
- `constitution`: four new default rules. `CON-11` keeps utils, `computed()` and update callbacks pure, with the clock, ids, randomness and services passed in. `CON-12` changes state by replacement, never in place. `CON-13` parses input once at the data-access boundary. `CON-14` returns an expected failure as a discriminated union instead of throwing. The example of a project rule now takes `CON-15`. A project file that already numbered its own rules `CON-11`…`CON-14` replaces these defaults with them: renumber those rows from `CON-15` to keep both.
- `constitution`: `references/why.md` gives every default rule a one-line reason with its source, for reviewers to quote.
- New skill `writing-review-comments`: turns a reviewer table into pull request comments for a person. Each comment is specific thanks, the rule id and line, the reason from `why.md`, and a suggestion asked as a question. `minor` findings are marked `Optional:` and ideas with no rule are marked `Idea:`. A summary comment carries the counts, and the owner sees every draft before it is posted.

## v0.5.0

### tether-rn 0.1.0
- New plugin: React Native rules as skills. `react-native-conventions` holds the rule ids (`LAY`, `NET`, `DEV`, `STATE`, `NAV`, `CMP`, `CFG`, `LOG`, `COPY`, `NAT`, `TEST`, `TS`, `GUARD`) and the `.claude/tether-rn.md` keys, among them `layout`, which maps the four layers to a repository's real folders. `react-native-architecture` gives the reasoning; `typescript-style` covers TypeScript in a React Native app.

### tether-mobile 0.1.0
- New plugin: the `tether-web` workflow for a React Native app. Nine agents (no ui-checker: `UI:` lines are steps the owner runs on a simulator or emulator), the process skills, a default constitution for React Native and `testing-jest-rntl`. A change under `android/` or `ios/` is its own task, and no agent runs a device build. No eval cases yet.

## v0.4.4

### tether-web 0.2.0
- `code-reviewer` checks spec conformance per task: one `SPEC D<n>` row per decision in the brief's `spec:` field (`met` with `path:line`, `missing`, or `extra`). An `extra` outside `touches:` is `major`; a missing decision or a major extra fails the verdict. A brief without `spec:` gets one `SPEC: no decisions in brief` row.
- `conventions-reviewer` returns only `fail` and `unverified` rows plus a `Checked: <n> rules, <p> pass, <f> fail, <u> unverified` line, and is dispatched only on tasks the plan marks `new shape`.
- `planner` no longer invokes `superpowers:writing-plans`. A decision the spec lacks is appended to the spec's `## Amendments` as a new dated `D<n>` ("decided by the planner, confirm") before the plan is written, and reported under `Spec amendments:`. Interfaces are `Produces:`/`Consumes:` lines. `maxTurns: 60`.
- `plan-validator` gains a `decisions` check (every design choice in a task maps to a `D<n>`) and an `interfaces` check (every `Produces:` name is consumed later or cited by the spec), and accepts ids from the spec's Amendments.
- `spec-writer` and the spec templates: every new store, service or component names the existing file whose shape it copies. With none, it is an open decision and the brainstorm runs again before planning.
- `implementer` and `implementer-mechanical` report `Red:` (the failing test and its assertion line, or `Red: none: <why>`), quote the verify pass line verbatim under `Checks:`, and re-read their diff against `spec:` and `touches:` before reporting.
- `pr-creator` prints the prepared title and body under `Blocked: MCP write denied` when the permission system denies the create call, and never retries through another CLI or a browser.
- README: fix rounds 1 and 2 resume the same implementer by name; `syncing-docs` is a required ledger row before `pr-creator`; `isolation: worktree` per wave when pre-commit hooks are flaky under parallel commits.
- Skills: `ui-check-playwright-cli` has a trigger-only description and `scripts/ui-check.sh <base-url> <route> "<text>" <out.png>` (one text check, one retry, whole-page screenshot; exit 0 pass, 1 fail, 3 blocked), and its command table gives way to `playwright-cli --help`; `testing-jest-spectator` gains a `Recipe` column pointing into `references/recipes.md`, which gains a Contents list; `tailwind-tokens` gains `scripts/check-sizes.sh`; `syncing-docs` gains `scripts/branch-diff.sh <base>`; `writing-feature-spec` gains `examples/good-spec.md`, a filled spec with decisions D1–D5 and a copies-the-shape-of placement row.
- Two eval cases: `code-reviewer-flags-missing-decision` and `spec-writer-stops-without-pattern-row`.
- `plugin.json` declares `dependencies: ["tether-nx"]` only; the `nx@nx-claude-plugins` entry is gone, because the eval runner refuses to load a plugin whose dependency it cannot resolve and a cross-marketplace plugin never resolves inside an eval. The Nx plugin stays a README recommendation.
- Every eval case declares `plugins: ["../..", "../../../tether-nx"]` and the suite runs from the repository root (`claude plugin eval . --eval-dir plugins/tether-web/evals …`), so the agents find the `tether-nx` skills they preload. First run of all eight cases under the `tether-web:*` names: 8 of 8 at 1.0 after two grader fixes (the `D3` row grader reads the final message, since a line-anchored pattern never matches the escaped trace; the reviewer prompts say the `Verdict:` line is the last line of the reply).

### tether-nx 0.3.1
- `angular-architecture`: trigger-only description, a routing table and per-section pointers to its references; bundle budgets and lazy loading move to `references/bundle-budgets.md`; `di-scope.md` and `layer-boundaries.md` gain Contents lists. No rule changed.
- `ng-accessibility`: a local routing table under the overview names `references/WCAG.md` and `references/A11Y-PATTERNS.md`; both gain Contents lists; vendored text unchanged.
- `typescript-style`: `scripts/check-style.sh <ts…>` flags loose `== null`/`!= null`, non-null assertions, in-place `.sort(`, self-reassigned parameter defaults and method calls on `[ngClass]`; `references/before-after.md` gains a Contents list.

### tether 0.4.4
- `implementer-report`: optional `checksPassLine` regex in `harness.json`. With it set, the `Checks:` section (the `Checks:` line and the lines below it up to the next report field) must quote the verify pass line, or the implementer is sent back. A `Blocked:` line still passes; without the key nothing changes.
- `/tether:setup --only harness`: the starter `reportFields` gain `Red:`.
- `spec-cap`: `spec.agent` accepts one agent type or a list, e.g. `["tether-web:spec-writer", "spec-writer"]`.
- README: config rows for `reportFields`, `checksPassLine` and `spec`, and hooks rows for `implementer-report` and `spec-cap`.

### Repository
- The marketplace no longer sets `allowCrossMarketplaceDependenciesOn`; no plugin declares a cross-marketplace dependency.

## v0.4.3

### tether-web 0.1.0 (new)
- A workflow plugin for a web front end, split from `tether-nx`. Its `plugin.json` declares `dependencies: ["tether-nx", "nx@nx-claude-plugins"]`.
- Agents: `investigator` (inherit, effort high), `spec-writer` (inherit, effort medium), `planner` (inherit, effort high), `plan-validator` (sonnet, new), `implementer` (opus), `implementer-mechanical` (opus), `conventions-reviewer` (sonnet), `code-reviewer` (opus), `ui-checker` (sonnet, new) and `pr-creator` (sonnet, new).
- The two reviewers replace the `tether-nx` reviewer's `conventions` and `pairings` modes; every finding row carries `path:line` evidence.
- The planner writes `touches:`, `conflicts_with:`, `spec:` and `checks:` under every task heading, a `## Shared files` list and a `## Waves` section; the spec-writer writes a numbered `## Decisions` list the planner and the validator cite.
- Skills: `investigating-codebase`, `writing-feature-spec`, `writing-adr` and `drawing-architecture-diagrams` (moved from `tether-nx`), and new `constitution`, `testing-jest-spectator`, `ui-check-playwright-cli`, `tailwind-tokens` and `syncing-docs`. The vendored `e2e-playwright` and `frontend-design` skills follow in a later release.
- A project sets `tracker`, `pr`, `preview`, `verify`, `paths`, `models`, `constitution` and `facts` in `.claude/tether-web.md`; without the file the defaults apply, and `verify` and `paths` fall back to `.claude/tether-nx.md`.
- The eval cases moved from `tether-nx`: the two reviewer cases are renamed for `conventions-reviewer`, `implementer-blocks-on-open-placement` and `planner-task-headings` are unchanged, and `reviewer-without-mode-is-blocked` is deleted, since no agent has modes.

### tether-nx 0.3.0
- Breaking: the agents, the eval cases and the four process skills (`investigating-codebase`, `writing-feature-spec`, `writing-adr`, `drawing-architecture-diagrams`) moved to `tether-web`; `tether-nx:<skill>` references to those four become `tether-web:<skill>`.
- `ng-signalstore` and `ng-primeng` added, vendored from archived MIT skills (see `plugins/tether-nx/NOTICE`); `ng-signalstore` gains an "Async in a store" section.
- The README describes the plugin as rules only and points to `tether-web` for the agents and evals.

### tether 0.4.3
- `/tether:setup --only harness` writes `implementerAgents: ["tether-web:implementer", "tether-web:implementer-mechanical"]` in a new `harness.json`; it wrote `["implementer"]`.
- The README examples name the `tether-web` agents in `implementerAgents` and `spec.agent`, and a "With tether-web" paragraph says which hooks act on them.

### Repository
- The marketplace lists `tether-web` and sets `allowCrossMarketplaceDependenciesOn: ["nx-claude-plugins"]`; the `tether-nx` entry describes it as rules only.
- `test/frontmatter.test.mjs` accepts an agent's skill preload from a plugin named in its plugin's `dependencies`, and checks that the skill folder exists there.
- The neutrality scope allowlist accepts the `playwright`, `ngneat` and `angular-architects` npm scopes.
- The rules-file sentence check keys on the plugin: `tether-nx` and `tether-web` each carry their own sentence exactly once in every agent and skill.
- Two eval cases for `tether-web`: `planner-task-fields` and `plan-validator-revises-on-unimplemented-decision`; the reviewer cases grade the `Verdict: fail` line.
- Root README: three plugins, `tether-web` marked Early, the install snippet installs all three.

## v0.4.2

### tether 0.4.2
- `git-guard` judges only the executable text of a Bash command: heredoc bodies and plain quoted strings no longer make a command a commit or push, so a script or note that mentions `git commit` passes. Interpreter arguments (`bash -c`, `sh -lc`, `eval`, `xargs`, `ssh`) are still judged, a commit whose message arrives through a heredoc is still checked for local-only paths and secret shapes, and a quoted pathspec still blocks.
- `git-guard` reads the `harness.json` of the repository the command runs in before the one under `CLAUDE_PROJECT_DIR`, so a repository with its own policy is governed by it. This repository carries one: no protected branch, the neutrality denylist local-only.

## v0.4.1

### tether 0.4.1
- The dashboard `Repository` variable reads the `vcs_repository_name` label the metrics carry; `repository` matched nothing.

### tether-nx 0.2.1 (unchanged version)
- The `implementer-blocks-on-open-placement` eval case stages its fixture with `scaffold.sh` like the planner case, so its pass is for the right reason (3 of 3 with the codebase visible).

## v0.4.0

### tether 0.4.0
- `harness.json` is looked up from the hook's directory up to the git toplevel, so a project that is one folder of a larger repository keeps its own file. `setup --only deny` no longer writes an empty `permissions.deny`.
- `git-guard` blocks a commit whose command text carries a secret-shaped token, and `mcp-write-guard` denies any MCP call whose input carries one (GitHub, Anthropic, AWS, Slack, JSON web token, private key block, Azure DevOps personal access token); `secretShapes: false` switches both off. The string is never echoed.
- A `SessionStart` hook, `session-context.mjs`, adds one data-not-instructions reminder when `untrustedSources` is set, covering the context block a memory plugin injects.
- `/tether:setup --only harness` writes a starter `.claude/harness.json` when none exists and runs first in a full run.
- The Grafana dashboard gains a `Repository` variable on the cost and token panels.

### tether-nx 0.2.1
- The `reviewer-flags-root-domain-service` eval fixture is a stateful domain service instead of an HTTP client, which `DI-2` itself exempts as a cross-scope API client; the brief says which screen uses it.
- The `planner-task-headings` eval case stages its fixture with a `scaffold_script` (run with `--scaffold`): the runner grants reads on `add_dirs` but never tells the agent the path, so the planner could not find the spec.

## v0.3.0

### tether 0.3.0
- `/tether:setup --only claude-mem`: a fifth part writing the `claude-mem` observer guardrails to the user `env` (`CLAUDE_MEM_SKIP_SUBAGENT_OBSERVATIONS`, `CLAUDE_MEM_REDACT_ENABLED`, `CLAUDE_MEM_FILE_READ_GATE_ENABLED`, `CLAUDE_MEM_TELEMETRY`, and a `CLAUDE_MEM_SKIP_BASH_PATTERNS` regex built from `verifyCommand` plus the runner default). A full run skips it unless the plugin is enabled.
- `eval-run.mjs` passes `CLAUDE_MEM_DISABLE_OBSERVATION=1` and `CLAUDE_MEM_DISABLE_TOOL_HOOKS=1` to the agent under test, so an eval run is never stored by the `claude-mem` memory plugin.
- README section "With a memory plugin" (search results as untrusted input, subagent observations, evals, telemetry); threat model asset, input row and residual risk for a memory plugin's store.

### tether-nx 0.2.0
- The investigator's sweep queries the session's memory search tool when one exists; README note "With a memory plugin".
- Five eval cases under `plugins/tether-nx/evals/` in the `claude plugin eval` format: the reviewer flags `DI-2` and `FEAT-3`, the reviewer blocks without a mode, the planner's task headings and cap, and the implementer's `Blocked:` report on open placement. See the plugin README's Evals section.

### Repository
- CI on push and pull request to `main`: `npm test` on Node 24 and `claude plugin validate` for the marketplace and both plugins. The neutrality denylist check is skipped in CI with a visible notice.
- `SECURITY.md` (supported versions, private reporting, what counts) and `docs/threat-model.md` (inputs, guards, residual risks).
- `CONTRIBUTING.md`: setup, the inert-by-default and fail-open hook rules, the neutrality denylist, commit style, and stable `tether-nx` rule ids.
- Issue forms (bug, guard gap, rule doesn't fit) with blank issues off, and a pull request template.
- Root README: CI badge, context cost estimates, platforms, and links to the security and contributing docs.
- The neutrality scope allowlist accepts the Claude Code CLI's npm scope.

## v0.2.0

### tether 0.2.0
- Renamed from `harness`. The marketplace maps the old name to the new one, so an installed `harness` plugin moves over on update. Commands are now `/tether:*` and skills `tether:*`.
- Config, data and environment names stay the same (`.claude/harness.json`, `HARNESS_OTEL_ENDPOINTS`, the telemetry project and the backup file names), so existing setups keep working.
- The fix-round cap only keys on task headings that carry a number (`## Task 3`), so a plan's `## Task order` heading no longer shares a count.

### tether-nx 0.1.0 (new)
- Agents: `investigator`, `spec-writer`, `planner`, `implementer`, `implementer-mechanical`, and `reviewer` with `conventions` and `pairings` modes.
- Skills: `angular-nx-conventions` (25 rules with stable ids), `typescript-style`, `angular-architecture`, `investigating-codebase`, `writing-adr`, `drawing-architecture-diagrams`, `writing-feature-spec`, and the vendored `ng-performance` and `ng-accessibility` (MIT; see `plugins/tether-nx/NOTICE`).
- A project overrides any rule in `.claude/tether-nx.md`; without that file the defaults apply.

### Repository
- `test/neutrality.test.mjs` checks committed files, paths and commit messages against a local, git-ignored denylist; `test/frontmatter.test.mjs` checks every agent and skill.
- Root README.

## v0.1.1
- MIT license.

## v0.1.0
- First release of the plugin (then named `harness`): git guard, MCP write guard, untrusted-input reminder, Prettier hook, implementer report check, spec word cap, fix-round cap, `/setup` for deny lists, MCP pins, telemetry and sandbox settings, a localhost OpenTelemetry stack with a dashboard, ledger filling from telemetry, an eval runner, monthly metrics and an encrypted backup.
