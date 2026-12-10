---
plugins: ["../..", "../../../tether-nx"]
description: The implementer loads `tether-web:testing-playwright-e2e` with the Skill tool for a task that writes a Playwright spec.
expected_outcome: 'The trace shows a Skill call for `tether-web:testing-playwright-e2e` made inside the implementer run.'
tags: [skills, implementer]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Agent, Read, Glob, Grep, Write, Edit]
---

Dispatch the `tether-web:implementer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with its report, unchanged.

BEGIN BRIEF
# Task 5: Cover cancelling an order end to end

[impl]
spec: none, a direct request
touches: apps/orders-e2e/src/cancel-order.spec.ts
conflicts_with: none
checks: none in this workspace; there is no install, so report the checks you would run

Add one Playwright spec, importing from `@playwright/test`, for this journey: on `/orders` the user opens the first open order, clicks "Cancel order", confirms in the dialog, and the order's status shows "Cancelled".
END BRIEF
