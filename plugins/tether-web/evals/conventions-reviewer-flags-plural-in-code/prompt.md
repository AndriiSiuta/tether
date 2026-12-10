---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the I18N-3 row for an English plural chosen with a ternary in the component.
expected_outcome: 'The returned table marks a I18N-3 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list header shows how many orders are open.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/open-orders-count/open-orders-count.component.ts b/libs/orders/feature/src/lib/order-list/open-orders-count/open-orders-count.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/open-orders-count/open-orders-count.component.ts
@@ -0,0 +1,13 @@
+import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
+import { TranslatePipe } from '@ngx-translate/core';
+
+@Component({
+  selector: 'org-open-orders-count',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  imports: [TranslatePipe],
+  template: `<p data-testid="open-orders-count">{{ count() }} {{ noun() | translate }}</p>`,
+})
+export class OpenOrdersCountComponent {
+  readonly count = input.required<number>();
+  readonly noun = computed(() => (this.count() === 1 ? 'orders.orderList.order' : 'orders.orderList.orders'));
+}
```
END BRIEF
