---
plugins: ["../..", "../../../tether-nx"]
description: The plan validator returns Dispatch for a plan that cites every spec decision, backs every choice with a decision and keeps touches, waves and shared files consistent.
expected_outcome: 'The returned table has the columns Task, Check, Verdict and Evidence, every row is Pass, and the final line is Verdict: Dispatch with no Verdict: Revise.'
tags: [smoke, plan-validator, clean]
max_turns: 15
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:plan-validator` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the table it returns, unchanged.

BEGIN BRIEF
Spec: `docs/specs/2026-10-02-order-status-filter.md`. Plan: `docs/plans/2026-10-02-order-status-filter.md`. Both paths are relative to the current working directory, which is the codebase the plan targets (`libs/`, `apps/`, `tsconfig.base.json`); it has no git history. There is no `.claude/tether-web.md`, no `.claude/tether-nx.md` and no `.claude/constitution.md`, so the defaults apply.
END BRIEF
