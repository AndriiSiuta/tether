---
name: fixing-bugs
description: Use when a ticket or report describes a defect in a web front end - a wrong value on screen, a crash, a state that never leaves loading, a regression after a merge - and it must be fixed rather than specced as a feature. Covers reproducing it, the failing test that comes first, the root cause, the smallest fix and what to record.
---

# Fixing bugs

Read `.claude/tether-web.md` first; where it differs from this file, it wins.

## Overview

A bug fix is proven by a test that failed before the fix and passes after it, at the layer where the cause lives. The feature pipeline (spec, plan, waves) is too heavy for most defects and too light on one thing: proof of the cause. This flow keeps the investigator, the implementer and both reviewers, and replaces the spec with a short bug brief.

## The flow

| Step | Who | Output |
|---|---|---|
| 1. Read the report | dispatcher | The symptom in one line, the steps, the expected and the actual result, the environment. A report without steps goes back to the reporter as a question; nothing is guessed. |
| 2. Trace | `investigator` with the symptom | The path from the screen to the data, the suspected file and line, the last commits that touched it (`git log -L` or `git log -S`), and any open follow-up in the area. |
| 3. Reproduce | dispatcher or the preview app | The bug seen once: a failing spec, a `UI:` line the `ui-checker` can run against `preview`, or a recorded step list. A bug that does not reproduce is reported back with what was tried, never fixed blind. |
| 4. Bug brief | dispatcher | A plan file under `paths.plans` with one task, built as below. The user confirms the cause before dispatch. |
| 5. Fix | `implementer` | The red test first (`Red:` quotes its failing assertion), then the smallest change that makes it green. No refactor, rename or cleanup beside it; those go under `Deferred:`. |
| 6. Review | `code-reviewer` always; `conventions-reviewer` when the fix adds a file or a new shape | The fix checked against `D1` and the pairings the cause implies (the same bug in a sibling, a fixture that pinned the wrong value). |
| 7. Record | `syncing-docs` | A follow-up for every sibling with the same cause that the fix did not touch, and an ADR only when the fix reverses an earlier decision. |

## The bug brief

~~~markdown
# Plan: Fix <symptom in a few words>

Report: <ticket key or link>. Symptom: <one line>. Cause: <path:line>, <why it is wrong>.

## Decisions

- D1: <the behaviour after the fix, stated as the user sees it>.

### Task 1: [impl] <imperative title>

```
touches: <the file with the cause>, <its spec>
conflicts_with: none
spec: D1
checks: verify --projects <project>
```

Red: <the test to add, at the layer of the cause, and the assertion that fails today>.
~~~

`D1` lives in the brief because a bug has no spec; the code-reviewer marks it `met` or `missing` like any decision.

## Where the test goes

| The cause is in | The red test is |
|---|---|
| A util, mapper or validator | A unit case in its spec with the input from the report |
| A store or service | A store spec driving the method with the response that broke it (an empty list, a `null` field, a 500) |
| A component's template or binding | A Spectator spec asserting the rendered text by `data-testid` |
| A route, guard or provider | A spec over the routes or the provider census |
| Timing (a late response, a double click) | A spec with a `Subject` or fake timers that orders the events as the report did |

A test at a higher layer than the cause passes for the wrong reason the next time the cause moves.

## Common mistakes

- Fixing the symptom where it shows (a `?? 0` in the template) instead of where the wrong value is made.
- A red test written after the fix and never seen failing.
- A fix that also renames, reformats or restructures: the reviewer cannot see the change that matters.
- Closing the bug while the same cause lives in a sibling: record it under `Deferred:` and in the follow-ups register.
