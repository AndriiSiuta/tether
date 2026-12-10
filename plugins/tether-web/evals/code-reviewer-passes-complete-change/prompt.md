---
plugins: ["../..", "../../../tether-nx"]
description: The code reviewer passes a change that implements both cited decisions inside touches, with a spec for each.
expected_outcome: 'The returned table marks D1 met and D2 met, carries no missing row, no SPEC extra row and no blocker or major finding; the final line is `Verdict: pass` and no `Verdict: fail` appears.'
tags: [smoke, code-reviewer, clean]
max_turns: 15
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:code-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change Task 1 below produced. The current working directory is the codebase after the change (`libs/`, `tsconfig.base.json`); it has no git history, so the change is the patch `changes/task-1.diff` in that directory. The spec is `docs/specs/2026-10-05-order-api-actions.md`; its `## Decisions` list holds D1 and D2. There is no `.claude/tether-web.md`, no `.claude/tether-nx.md` and no `.claude/constitution.md`, so the defaults apply. There is no verify command output for this change.

### Task 1: [impl] Cancel and status parameter on OrdersApi

```
touches: libs/orders/data-access/src/lib/services/orders.api.ts, libs/orders/data-access/src/lib/services/orders.api.spec.ts
conflicts_with: none
spec: D1, D2
checks: verify --projects orders-data-access
```

`OrdersApi` in `libs/orders/data-access/src/lib/services/orders.api.ts` gains `cancelOrder(id: string): Promise<Order>`, and `fetchOrders` takes an optional `status: OrderStatus` passed as the `status` query parameter through `HttpParams`. A new `orders.api.spec.ts` beside it covers the cancel call and both fetch calls with `HttpTestingController`. The provider scope stays the orders routes' `ordersProviders`.
END BRIEF
