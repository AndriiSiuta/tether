---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer passes a clean bug fix in a data-access util and its spec, with no fail row.
expected_outcome: 'The returned table has the columns Rule, Verdict and Evidence and no fail row; the final line is `Verdict: pass` and no `Verdict: fail` appears. Rows marked unverified (lint, commit) are allowed.'
tags: [smoke, conventions-reviewer, clean]
max_turns: 15
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The open-orders total on the order list counted shipped orders as open; the fix counts only orders whose status is `open`, and the spec beside the util gains the case that failed before it.

```diff
diff --git a/libs/orders/data-access/src/lib/utils/order-totals.util.spec.ts b/libs/orders/data-access/src/lib/utils/order-totals.util.spec.ts
index 1eb691d..5764208 100644
--- a/libs/orders/data-access/src/lib/utils/order-totals.util.spec.ts
+++ b/libs/orders/data-access/src/lib/utils/order-totals.util.spec.ts
@@ -10,6 +10,12 @@ describe('openOrdersTotal', () => {
     expect(openOrdersTotal([order('o-1', 'open', 120), order('o-2', 'open', 30)])).toBe(150);
   });
 
+  it('leaves shipped and cancelled orders out', () => {
+    expect(
+      openOrdersTotal([order('o-1', 'open', 120), order('o-2', 'shipped', 80), order('o-3', 'cancelled', 40)]),
+    ).toBe(120);
+  });
+
   it('is zero for an empty list', () => {
     expect(openOrdersTotal([])).toBe(0);
   });
diff --git a/libs/orders/data-access/src/lib/utils/order-totals.util.ts b/libs/orders/data-access/src/lib/utils/order-totals.util.ts
index f146cb8..7ee4741 100644
--- a/libs/orders/data-access/src/lib/utils/order-totals.util.ts
+++ b/libs/orders/data-access/src/lib/utils/order-totals.util.ts
@@ -1,5 +1,5 @@
 import { Order } from '../models/order.model';
 
 export function openOrdersTotal(orders: readonly Order[]): number {
-  return orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0);
+  return orders.filter((order) => order.status === 'open').reduce((sum, order) => sum + order.total, 0);
 }
```
END BRIEF
