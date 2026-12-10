---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the JEST-10 row for a spec that builds its data in beforeEach into describe-level let variables.
expected_outcome: 'The returned table marks a JEST-10 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The open-orders total util gains a spec case for orders with a zero total.

```diff
diff --git a/libs/orders/data-access/src/lib/utils/order-totals-zero.util.spec.ts b/libs/orders/data-access/src/lib/utils/order-totals-zero.util.spec.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/data-access/src/lib/utils/order-totals-zero.util.spec.ts
@@ -0,0 +1,19 @@
+import { Order } from '../models/order.model';
+import { openOrdersTotal } from './order-totals.util';
+
+describe('openOrdersTotal with zero totals', () => {
+  let orders: Order[];
+  let total: number;
+
+  beforeEach(() => {
+    orders = [
+      { id: 'o-1', status: 'open', total: 0 },
+      { id: 'o-2', status: 'open', total: 25 },
+    ];
+    total = openOrdersTotal(orders);
+  });
+
+  it('counts a zero total as zero', () => {
+    expect(total).toBe(25);
+  });
+});
```
END BRIEF
