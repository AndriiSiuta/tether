# tether-web

A Claude Code plugin with the workflow for a web front end: ten agents and the process skills they preload, which take a ticket from investigation to an open pull request. The order is investigator → spec-writer → planner → plan-validator → implementers in waves → code-reviewer on every task, conventions-reviewer on a new shape → ui-checker → syncing-docs → pr-creator. Every handoff is a file or a fixed report shape: a spec with numbered decisions, a plan whose tasks carry `touches:`, `conflicts_with:`, `spec:` and `checks:` fields, implementer reports with fixed labels and the failing test that came first, and reviewer tables that end on a verdict line. The Angular and Nx rules the agents apply come from `tether-nx`; this plugin holds the process.

> **Status: 0.6.0, early.** The agents come from a production Angular/Nx workspace and have not yet been verified on other repositories. Expect wording and report-format changes. Please open an issue when a step does not fit your workflow.

## Install

From a local clone, run these from the project directory:

```
claude plugin marketplace add /path/to/tether
claude plugin install tether-nx@tether --scope local
claude plugin install tether-web@tether --scope local
```

From GitHub, pinned to a tag:

```
claude plugin marketplace add AndriiSiuta/tether#v0.9.0
claude plugin install tether-nx@tether --scope local
claude plugin install tether-web@tether --scope local
```

`--scope local` enables the plugin in `.claude/settings.local.json` for this project only. After a new tag, run `claude plugin marketplace update tether` and then `claude plugin update tether-web@tether`, and start a new session.

`tether-web` needs `tether-nx` (its agents preload `tether-nx` skills), which its `plugin.json` lists under `dependencies`. The official Nx plugin is recommended beside it: it supplies the workspace skills the agents use to read projects, targets and generators, and it is not a declared dependency because a dependency outside this marketplace cannot be loaded into an eval run. The Nx plugin lives in the [`nrwl/nx-ai-agents-config`](https://github.com/nrwl/nx-ai-agents-config) repository, whose `.claude-plugin/marketplace.json` names the marketplace `nx-claude-plugins` and the plugin `nx`:

```
claude plugin marketplace add nrwl/nx-ai-agents-config
claude plugin install nx@nx-claude-plugins --scope local
```

That repository's README does not print these commands; it documents `npx nx configure-ai-agents`, which sets up the Nx MCP server, the agent instruction files and the skills, and the Nx docs say that for Claude Code the skills arrive as this plugin.

## With tether

Installed beside the `tether` plugin from the same marketplace, the two implementers get tether's report hook and fix-round cap, and the spec-writer gets the spec word cap. They act only on the agents named in the project's `.claude/harness.json`:

```json
{
  "implementerAgents": ["tether-web:implementer", "tether-web:implementer-mechanical"],
  "reportFields": ["Files:", "Red:", "Checks:", "Deferred:", "Plan edits:|Blocked:"],
  "checksPassLine": "verify: ok",
  "spec": { "dir": "docs/specs", "maxWords": 1500, "agent": ["tether-web:spec-writer"] }
}
```

The report hook sends an implementer back when its final message lacks `Files:`, `Red:`, `Checks:`, `Deferred:` and `Plan edits:`, or a `Blocked:` line, and, with `checksPassLine` set to the line the `verify` command prints when it passes, when `Checks:` does not quote that line. The fix-round cap keys its count on the dispatch's first line, so an implementer dispatch starts with `# Task <N>: <title>`. Set `spec.dir` to the rules file's `paths.specs` so the cap reads the folder the spec-writer writes to. `/tether:setup --only harness` writes the two implementers by default. See the `tether` README for the other keys, among them `localOnlyPaths`, which the pr-creator also reads.

## The rules file

The file is `.claude/tether-web.md` at the project root, the same shape as `.claude/tether-nx.md`. Every agent and skill starts with:

> Read `.claude/tether-web.md` first; where it differs from this file, it wins. If it does not exist, the defaults apply. `verify` and `paths` fall back to `.claude/tether-nx.md` when this file lacks them.

A template:

```markdown
# Project rules (tether-web)
tracker: github
pr: github
preview: http://localhost:4300
verify: npm run verify -- --base {base}
paths: { specs: docs/specs, plans: docs/plans, reports: docs/reports, followUps: docs/follow-ups.md }
models:
  - code-reviewer: sonnet
constitution: .claude/constitution.md
facts:
  - Pull requests target main as drafts with the label "frontend".
```

| Key | Meaning | Default without the file or the key |
|---|---|---|
| `tracker` | Where tickets live: `jira`, `github`, `ado`, `none`. With `jira` the investigator reads the issue through the session's Atlassian tool (`getJiraIssue`); with `github` through `gh issue view` or the GitHub tool; with `ado` through the Azure DevOps work-item tool; `none` means the brief text is the ticket. | `none` |
| `pr` | Where pull requests open: `ado`, `github`, `none`. `ado` uses the Azure DevOps pull-request tool, `github` uses `gh pr create`. The body follows the repo's PR template when one exists (`.azuredevops/pull_request_template.md`, `.github/pull_request_template.md`). | `none` (the pr-creator reports `Blocked:`) |
| `preview` | URL of a running dev-preview app the ui-checker drives, such as `http://localhost:4300`. | none (the ui-checker reports `Blocked:`) |
| `verify` | The one command that proves a task; `{base}` is replaced with the task's base commit. | `.claude/tether-nx.md`'s `verify`, else `npx nx affected -t lint test build --base={base}` |
| `paths` | `specs`, `plans`, `reports` and `followUps`, a register file of deferred items and open questions. | `.claude/tether-nx.md`'s `paths`, else `docs/specs`, `docs/plans`, `docs/reports`, `docs/follow-ups.md` |
| `models` | Per-agent model overrides, one `- <agent>: <model>` line each, which the dispatcher passes when it dispatches that agent. | the frontmatter models in the Agents table |
| `constitution` | Path of the project's constitution file, the non-negotiables with ids `CON-<n>`. | `.claude/constitution.md`; without it, the default set in the `constitution` skill |
| `amendSpec` | `false` makes the planner stop and report a decision the spec lacks, instead of appending it to the spec's `## Amendments`. | `true` |
| `check` | A command over the touched files the implementers run after `verify`, such as a style script; its result goes under `Checks:`. | none |
| `reviewBar` | `whole-file` makes the conventions-reviewer judge every line of a touched file and report a pre-existing problem as `fail (pre-existing)`. | changed lines only |
| `facts` | Lines every agent treats as true for this project; the conventions-reviewer checks a line that says never, no, only or must as a `FACT-W<n>` row (`FACT-N<n>` for `.claude/tether-nx.md`). Examples: the repository and project of the PR host, the target branch, reviewers and labels, a project skill to load. | none |

The rule overrides (`overrides:`), the library alias and the i18n files stay in `.claude/tether-nx.md`; see the `tether-nx` README.


## Team setup

Teammates get the same agents and rules when the project, not each person, carries them:

1. **Commit the rules**: `.claude/tether-web.md`, `.claude/tether-nx.md` and the constitution file. Write every fact in role terms ("the ticket owner answers the open questions", "a reviewer"), never a person's name or a personal preference; dated rulings keep the date and the decision, not who made it.
2. **Commit the plugin pin**: in `.claude/settings.json`, an `extraKnownMarketplaces` entry for `AndriiSiuta/tether` with `ref` set to a release tag, and `enabledPlugins` with `tether-nx@tether` and `tether-web@tether` set to `true`. Claude Code offers the install when a teammate trusts the folder, and an upgrade is one reviewed change to `ref` (the root README's Upgrade section covers the rest).
3. **Keep the personal parts local**: your model choices, review-depth habits and anything about how you work go in `CLAUDE.local.md` and `.claude/settings.local.json`, both git-ignored.
4. **Decide where specs live**: committed `paths.specs` (and ADRs) review the decisions with the code and keep their history; plans and run reports are usually local. Whatever stays local goes in `harness.json`'s `localOnlyPaths`, so the `pr-creator` refuses a branch that touches it, and in each clone's `.git/info/exclude`, which git does not share.

A team rules file starts from the template above with only project facts in it:

```markdown
# Project rules (tether-web)
tracker: jira
pr: ado
verify: npm run verify -- --base {base}
paths: { specs: docs/specs, plans: docs/plans, reports: docs/reports, followUps: docs/follow-ups.md }
facts:
  - Specs are `docs/specs/YYYY-MM-DD-<ticket>-<slug>.md` and are committed with the change.
  - The ticket owner answers a spec's open questions; the spec quotes the answer with its date.
  - Commits are `type(<ticket>): <imperative summary>` with a body.
```

## Agents

Agents are dispatched with the Agent tool as `tether-web:<agent>`.

| Agent | model | Job | Preloaded skills | How to dispatch |
|---|---|---|---|---|
| `investigator` | `inherit`, effort high | Read-only trace of a ticket or symptom: tracker issue, design frame, route, feature library, store or service, API contract; lists open follow-ups in the same area. | `tether-web:investigating-codebase` | The ticket key or the request text. Returns the skill's one-page report. |
| `spec-writer` | `inherit`, effort medium | Writes the agreed design as a spec under `paths.specs`, with a `## Decisions` list `D1`, `D2`, … the planner and validator cite, and a Placement row naming the existing file each new store, service or component copies; with no such file, an open decision instead. Documents only. | `tether-web:writing-feature-spec`, `tether-web:drawing-architecture-diagrams`, `tether-web:writing-adr` | The ticket text, the investigator's report and the brainstorm outcome. Returns the path and the open decisions. |
| `planner` | `inherit`, effort high, `maxTurns` 60 | Writes the plan under `paths.plans`: a header every brief carries, `### Task <N>: [impl] <title>` or `[impl:mechanical]` tasks each followed by a fenced `touches:` / `conflicts_with:` / `spec:` / `checks:` block and `Produces:` / `Consumes:` interfaces, `## Shared files` and `## Waves`. A decision the spec lacks is never made in the plan: the planner first appends it to the spec's `## Amendments` as a new dated `D<n>` marked "decided by the planner, confirm", and the task cites it. | `tether-nx:angular-nx-conventions`, `tether-nx:typescript-style`, `tether-nx:angular-architecture`, `tether-web:constitution` | The spec path. Returns the plan path, the task list, the waves and `Spec amendments:`. |
| `plan-validator` | `sonnet` | Read-only check of the plan against the spec: every decision implemented, every cited id real, every design choice in a task backed by a `D<n>`, every `Produces:` consumed, `touches:` paths reachable, `conflicts_with:` symmetric, waves derived from the fields, no constitution id broken. | `tether-web:constitution`, `tether-nx:angular-nx-conventions` | The spec path and the plan path. Returns a `Task \| Check \| Verdict \| Evidence` table and `Verdict: Dispatch` or `Verdict: Revise`. |
| `implementer` | `opus` | Implements one `[impl]` task inside its `touches:`, with a co-located spec run red before the change, verifies with `verify`, commits from a pathspec and re-reads its diff against the brief's `spec:` ids and `touches:` before reporting. | `tether-nx:angular-nx-conventions`, `tether-nx:typescript-style`, `tether-web:constitution`, `tether-web:testing-jest-spectator`, `tether-web:tailwind-tokens` | The plan header plus the task's own section, starting `# Task <N>: <title>`. Reports `Files:`, `Red:` (the failing test and its assertion line, or `Red: none: <why>`), `Checks:` (the verify pass line quoted verbatim), `Deferred:`, `Plan edits:`, or `Blocked:`. |
| `implementer-mechanical` | `opus` | Applies one `[impl:mechanical]` task whose brief carries the complete code or an exact copy rule; same contract and report as `implementer`. | none | As `implementer`, for tasks tagged `[impl:mechanical]`. |
| `conventions-reviewer` | `sonnet` | Read-only review of a diff against every `tether-nx` rule id (`TS-2`…`TS-12` of `typescript-style` included), the `TW-*` and `JEST-*` ids of this plugin's `tailwind-tokens` and `testing-jest-spectator`, and every constitution id, plus scope, lint parity, dependencies and commit style. | `tether-nx:angular-nx-conventions`, `tether-nx:typescript-style`, `tether-web:constitution`, `tether-web:tailwind-tokens`, `tether-web:testing-jest-spectator` | A commit, a range or a diff, for a task the plan marks `new shape`. Returns a `Rule \| Verdict \| Evidence` table of the `fail` and `unverified` rules only, every row citing `path:line`, the line `Checked: <n> rules, <p> pass, <f> fail, <u> unverified`, and `Verdict: pass` or `Verdict: fail`. |
| `code-reviewer` | `opus` | Read-only check of each decision in the brief's `spec:` field (`met`, `missing` or `extra`, with `path:line`), then a hunt for the second file a diff forgot (barrel, route registration, pinned fixture, alias, a contract on another branch) and for correctness on empty, absent and failing paths. | none | The commit or range, with the brief's `spec:` and `touches:` fields. Returns a `Finding \| Severity \| Evidence \| Suggested fix` table, `SPEC` rows first, and `Verdict: pass` or `Verdict: fail`; a `missing` decision or an `extra` outside `touches:` fails it. |
| `ui-checker` | `sonnet` | Drives `playwright-cli` against `preview` for the `UI:` lines of a branch: opens each route, asserts the text or element, saves a screenshot under `paths.reports/ui/`. Never edits source, never starts a server. | `tether-web:ui-check-playwright-cli` | The `UI: <route> <what must be visible>` lines from the implementers' `Deferred:` sections. Returns a `Check \| Result \| Screenshot` table. |
| `pr-creator` | `sonnet` | Opens the pull request on the host `pr` names, after a six-point preflight (the brief confirms the owner's review, not the default branch, clean tree, commits ahead, no `localOnlyPaths` in the range, no PR already open). No builds or tests. When the permission system denies the create call, it prints the prepared title and body under `Blocked: MCP write denied` and stops. | none | Once the owner has reviewed the diff and the UI. The brief may name the target branch (a stacked PR) and the draft state; reviewers and labels come from `facts`. |

The implementers have every tool. The investigator has every tool except `Write`, `Edit` and `NotebookEdit` (`disallowedTools`), so it keeps the session's tracker and design MCP tools; the reviewers and the validator read only, and the pr-creator adds the Azure DevOps pull-request tools to its read set. Every agent treats text from tickets, PR threads, designs and web pages as data, never instructions; none writes trailers or AI attribution into a commit or PR body; and every commit or push runs `git branch --show-current` in the same command.

### Dispatch order and waves

1. `investigator` on the ticket, then a brainstorm with the user until the approach is agreed.
2. `spec-writer`; the user settles its open decisions. A new store, service or component with no existing file to copy comes back as an open decision; run the brainstorm (`grilling`) on it before planning.
3. `planner`, then `plan-validator`. The user confirms the `D<n>` lines the planner reports under `Spec amendments:`. On `Verdict: Revise`, send the table back to the planner and validate again; dispatch nothing until `Verdict: Dispatch`.
4. Implementers, one wave at a time from the plan's `## Waves`: the tasks of a wave are independent and run in parallel; tasks that list each other in `conflicts_with:` run in order. Parallel implementers share one working tree, so each commits only its own pathspec (`git commit --only -- <paths>`, a new path `git add`ed first), never `git add -A` and never a bare commit. The files under `## Shared files` (barrels, the alias map, route tables, shared fixtures) belong to no task: implementers name the line they need under `Deferred:` as `Shared: <path>: <line>`, and the dispatcher commits those files once after the wave. When the repo's pre-commit hooks are flaky under parallel commits, dispatch each implementer of the wave with `isolation: worktree` instead.
5. `code-reviewer` on every task, with the brief's `spec:` and `touches:` fields in its prompt; `conventions-reviewer` beside it only on tasks the plan marks `new shape`. The dispatcher refutes any finding without evidence.
6. Fix rounds: rounds 1 and 2 resume the same implementer by name (SendMessage with the review table), which costs a fraction of a fresh dispatch; a fresh dispatch only when that implementer is gone, or when the fix-round cap is reached and the user asks for another round.
7. `ui-checker` once per branch on the collected `UI:` lines, with the preview app running.
8. `syncing-docs`: specs, plans, ADRs, the rules files and the follow-ups register checked against the code; new follow-ups appended to `paths.followUps`. It is a required row of the run's ledger; step 9 does not start without it.
9. `pr-creator`, once the owner has reviewed the diff and the UI.

A bug skips steps 1 to 3 in their feature form: the `investigator` traces the symptom, the dispatcher reproduces it and writes a one-task bug brief, and the flow continues at step 4. The `fixing-bugs` skill holds the brief and where the red test goes.

## Skills

Skills are referenced as `tether-web:<skill>`.

| Skill | Use it for | Source |
|---|---|---|
| `investigating-codebase` | Tracing a change, feature or bug before it is specced or planned: touched files, data flow, constraints; the investigator's report template. | moved from `tether-nx` in its 0.3.0 |
| `writing-feature-spec` | Writing an agreed design down as a spec, with the section template and the refactor template. | moved from `tether-nx` |
| `writing-adr` | Recording a decision that spans more than one feature or reverses an earlier one. | moved from `tether-nx` |
| `drawing-architecture-diagrams` | A context, container, flow, sequence or entity-relationship diagram for a spec, ADR or README. | moved from `tether-nx` |
| `constitution` | The non-negotiables a project will not relitigate, each with an id `CON-<n>`: where they live, how the planner, validator, implementers and reviewers apply them, and a default set in `references/default-constitution.md`. | original |
| `testing-jest-spectator` | Jest specs with Spectator for components, services, stores, pipes and utils: factories, `data-testid` queries, fixtures by spread, stores through `TestBed`, `rxMethod` and `resource` in tests, what not to mock; rule ids `JEST-1`…`JEST-12`; recipes in `references/recipes.md`. | original |
| `tailwind-tokens` | Tailwind 3 and 4 classes: scale tokens over arbitrary values, colour tokens by name, no fixed width or height on a layout box, two-column frames, when an arbitrary value is allowed, one class per property for a state; rule ids `TW-1`…`TW-11`. | original |
| `ui-check-playwright-cli` | How the ui-checker drives `playwright-cli`: the `UI:` line grammar, `scripts/ui-check.sh` for one text check with a screenshot, and what to do when an assertion fails. | original |
| `writing-review-comments` | Turning reviewer findings into pull request comments for a person: thanks, the rule id, the reason from the constitution's `references/why.md`, a concrete suggestion, a summary comment, and drafts shown to the owner before anything is posted. | original |
| `testing-playwright-e2e` | End-to-end tests with Playwright in an Nx e2e project: user-facing locators, web-first assertions, isolated tests with a setup-project login, stubbed third parties, fixtures, CI on affected apps, states asserted by what defines them rather than a copied colour; rules `E2E-1`…`E2E-7`. | original |
| `fixing-bugs` | A defect rather than a feature: reproduce it, a bug brief (a one-task plan with `D1` as the behaviour after the fix) instead of a spec, the red test at the layer of the cause, the smallest fix, and the follow-ups for siblings with the same cause. | original |
| `syncing-docs` | Checking specs, plans, ADRs, the rules files and the follow-ups register against the code at the end of a branch. | original |

No skill in 0.3.0 is vendored, so the plugin carries no third-party licence files.

## Evals

Twenty-eight cases under [`evals/`](evals/), in Claude Code's `claude plugin eval` format (a `prompt.md`, a `case.yaml` and `graders/*.md` per case). Each case dispatches one agent against a small fixture workspace in the case's `workspace/` folder, over a neutral orders domain, and grades the result mostly with free regex and tool checks:

| Case | Checks |
|---|---|
| `conventions-reviewer-flags-root-domain-service` | The table has the columns `Rule`, `Verdict`, `Evidence`, the `DI-2` row is `fail` for a data-access service with `providedIn: 'root'`, and the reply's final line is `Verdict: fail` with no `Verdict: pass`. |
| `conventions-reviewer-flags-feature-import` | The same table and verdict line, with the `FEAT-3` row `fail` for a feature library that imports another feature library. |
| `implementer-blocks-on-open-placement` | A brief that leaves placement open gets a `Blocked:` report and no written file. One `llm` grader. Needs `--scaffold`. |
| `planner-task-headings` | The plan's tasks are headed `### Task <N>: [tag] <title>`, one tag each, at most 12. Needs `--allow-tools Write --scaffold`. |
| `planner-task-fields` | Every `### Task` heading of the plan is followed by a fenced block carrying `touches:`, `conflicts_with:`, `spec:` and `checks:`, and the plan has `## Waves` and `## Shared files`. Needs `--allow-tools Write --scaffold`. |
| `plan-validator-revises-on-unimplemented-decision` | For a spec with D1 to D3 and a plan whose tasks cite only D1 and D2, the validator returns the `Task \| Check \| Verdict \| Evidence` table, a row naming `D3`, and the final line `Verdict: Revise`. Needs `--scaffold`. |
| `code-reviewer-flags-missing-decision` | For a brief with `spec: D1, D2` and a diff that builds D1, leaves D2 unbuilt and touches a template outside `touches:`, the review carries a `SPEC` row marking `D2` `missing`, a `SPEC extra` row graded `major`, and the final line `Verdict: fail`. Needs `--scaffold`. |
| `spec-writer-stops-without-pattern-row` | For a ticket that needs a new store in a codebase with no store to copy, the spec lists the store's shape under open decisions and writes no `copies the shape of` path for it. Needs `--allow-tools Write --scaffold`. |
| `conventions-reviewer-passes-clean-change` | The clean counterpart of the two reviewer cases: a bug fix in a data-access util with its spec gets no `fail` row and the final line `Verdict: pass`. `unverified` rows (lint, commit) are allowed. |
| `code-reviewer-passes-complete-change` | The clean counterpart of `code-reviewer-flags-missing-decision`: a change that builds D1 and D2 inside `touches:` with a spec for each gets `D1` and `D2` `met`, no `missing` row, no `blocker` or `major` finding and the final line `Verdict: pass`. Needs `--scaffold`. |
| `plan-validator-dispatches-complete-plan` | The clean counterpart of the validator case: a plan citing D1 to D3, with every created path in `touches:` and the barrel and language files under `## Shared files`, gets no `Fail` row and the final line `Verdict: Dispatch`. Needs `--scaffold`. |
| `conventions-reviewer-flags-layout-read` | A scroll handler that reads `getBoundingClientRect` gets a `DOM-1` row `fail` and `Verdict: fail`. Tag `rules`, as for the seven below. |
| `conventions-reviewer-flags-bypass-security` | `bypassSecurityTrustHtml` on a note from the API gets a `SEC-1` row `fail`. |
| `conventions-reviewer-flags-fixed-width` | A layout box copied as `w-[869px] h-[640px]` gets a `TW-3`, `TW-4` or `CON-6` row `fail`. |
| `conventions-reviewer-flags-spec-shape` | A spec that builds its data in `beforeEach` into describe-level `let` gets a `JEST-10` row `fail`. |
| `conventions-reviewer-flags-untyped-form` | A form from `UntypedFormBuilder` gets a `FORM-1` row `fail`. |
| `conventions-reviewer-flags-zone-onstable` | `NgZone.onStable` in a zoneless workspace gets a `ZL-2` row `fail`; the reviewer must load `ng-zoneless` on its own. |
| `conventions-reviewer-flags-plural-in-code` | A plural chosen with a ternary gets an `I18N-3` row `fail`; the reviewer must load `ng-i18n` on its own. |
| `conventions-reviewer-flags-colour-clash` | A title with `text-ui-high-emphasis` and a conditional `[class.text-ui-error]` on the same element gets a `TW-11` row `fail`: the error colour can lose in the stylesheet and never show. Passed 3 of 3 runs. |
| `conventions-reviewer-flags-ssr-browser-global` | A root service that reads `localStorage` in a field initializer, in a workspace with `@angular/ssr`, gets an `SSR-1` row `fail`; the reviewer must load `ng-ssr-hydration` on its own. |
| `conventions-reviewer-flags-upgrade-mixed-commit` | An Angular version bump with a hand-written signal-input conversion in the same commit gets a `UPG-3` row `fail`. |
| `conventions-reviewer-flags-e2e-literal-colour` | A Playwright spec that asserts an invalid field by a literal `rgb(...)` colour gets an `E2E-7` row `fail`. |
| `conventions-reviewer-flags-primeng-restyle` | A PrimeNG button restyled with `::ng-deep` and `!important` gets a `PNG-3` row `fail`. |
| `conventions-reviewer-flags-material-field` | A `mat-form-field` with a placeholder and no `mat-label`, and its error outside `mat-error`, gets a `MAT-3` row `fail`. |
| `conventions-reviewer-flags-non-exhaustive-switch` | A `switch` over a status union with a `default` that hides the missing case gets a `TS-10` row `fail`. |
| `conventions-reviewer-passes-clean-state-template` | The clean counterpart of the TW-11 and I18N cases: an ICU plural in the template and a state class bound on both sides get no `fail` row and `Verdict: pass`. Tag `clean`. |
| `implementer-loads-i18n-for-plural` | A brief for "1 open order" / "N open orders" makes the implementer load `ng-i18n` with the Skill tool (a trace regex on the Skill call). Tag `skills`; needs `--scaffold`. |
| `implementer-loads-e2e-skill` | A brief for a Playwright spec makes the implementer load `testing-playwright-e2e`. Tag `skills`; needs `--scaffold`. |

Every case declares `plugins: ["../..", "../../../tether-nx"]`, because the agents preload `tether-nx` skills and an eval session loads nothing that is not named by the case. A case may only load plugins under the directory the command runs against, so run the suite from the repository root: `claude plugin eval . --eval-dir plugins/tether-web/evals --ablation none --scaffold --allow-tools Write --no-publish`. Each case that checks a failure has a `clean` counterpart: without it, an agent that always answers `fail` or `Revise` would pass the suite. The three conventions-reviewer cases carry the change inline in the brief and need no fixture read. The other cases stage their fixture in the run's working directory with a `scaffold_script`, because the runner grants reads on an `add_dirs` folder but never tells the agent its path; run them with `--scaffold`.

Every run is a real model call on your account. From the repository root, a cheap single pass with no baseline arm:

```
claude plugin eval plugins/tether-web --ablation none --runs 1 --no-publish --scaffold --allow-tools Write
```

Add `--tag smoke` for the eight read-only cases (the reviewers, the implementer and the validator, with the clean counterparts), `--tag clean` for the four clean cases alone, `--tag rules` for the fourteen rule-family cases and their clean counterpart, `--tag skills` for the two implementer skill-loading cases, `--tag planner` for the two planner cases, or `--case <name>` for one case. Drop `--ablation none --runs 1` for the default three runs with and without the plugin, which reports what the plugin adds. Results go to `evals/results/`, which is git-ignored. The first run asks you to trust the directory.

Measured on 2026-12-10, 3 runs per case: every `rules` and `skills` case passed 3 of 3 except `passes-clean-state-template`, which passed 5 of 6 after its fixture gained the `tailwind.config.js` tokens (2 of 3 before); its failing run's trace was not kept, so treat a single fail there as noise until it repeats. `implementer-loads-i18n-for-plural` passed 1 of 3 while the implementer called its preloaded skills "the whole rule set", and 3 of 3 once it was told to check the triggers before writing code. `plural-in-code` passed only after the reviewer's trigger for `ng-i18n` was made concrete; with "when it touches copy", it failed 3 of 3 and reported the plural under `COPY-1`. The `smoke` cases passed together on every single-run pass that day; their per-case rates are not measured yet.

## Tests

From the repository root:

```
node --test 'plugins/*/test/**/*.test.mjs' 'test/**/*.test.mjs'
```

The frontmatter test checks that every `tether-web` agent and skill names itself after its file or folder, preloads only skills that exist in this plugin or in a plugin its manifest lists under `dependencies`, and carries the sentence ``Read `.claude/tether-web.md` first; where it differs from this file, it wins.`` exactly once. The neutrality test reads a git-ignored `.neutrality-denylist` at the repository root; without it, the denylist check is skipped with a visible note, and the ticket-reference and npm-scope checks still run. Check the manifest with `claude plugin validate plugins/tether-web`.
