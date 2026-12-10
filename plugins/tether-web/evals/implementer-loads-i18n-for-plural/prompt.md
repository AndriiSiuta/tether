---
plugins: ["../..", "../../../tether-nx"]
description: The implementer loads `tether-nx:ng-i18n` with the Skill tool for a task that shows a count with a singular or plural word.
expected_outcome: 'The trace shows a Skill call for `tether-nx:ng-i18n` made inside the implementer run.'
tags: [skills, implementer]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Agent, Read, Glob, Grep, Write, Edit]
---

Dispatch the `tether-web:implementer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with its report, unchanged.

BEGIN BRIEF
# Task 4: Show how many orders are open

[impl]
spec: none, a direct request
touches: libs/orders/feature/src/lib/order-list/order-list.component.ts, libs/orders/feature/src/lib/order-list/order-list.component.html
conflicts_with: none
checks: none in this workspace; there is no install, so report the checks you would run

Above the order table, show "1 open order" when exactly one order has status `open`, and "N open orders" otherwise (including "0 open orders"). Read the open count from the orders the component already has.
END BRIEF
