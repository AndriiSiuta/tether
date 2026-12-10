---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the TS-10 row for this change.
expected_outcome: 'The returned table marks a TS-10 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. A util that maps an order status to the label the order list shows.

```diff
diff --git a/libs/orders/data-access/src/lib/utils/order-status-label.util.ts b/libs/orders/data-access/src/lib/utils/order-status-label.util.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/data-access/src/lib/utils/order-status-label.util.ts
@@ -0,0 +1,12 @@
+import { OrderStatus } from '../models/order.model';
+
+export function orderStatusLabel(status: OrderStatus): string {
+  switch (status) {
+    case 'open':
+      return 'Open';
+    case 'cancelled':
+      return 'Cancelled';
+    default:
+      return '';
+  }
+}
```
END BRIEF
