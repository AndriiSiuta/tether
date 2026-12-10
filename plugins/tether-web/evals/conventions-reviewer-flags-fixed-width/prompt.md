---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the TW-3 or TW-4 or CON-6 row for a layout box with a width and height copied in pixels from the design frame.
expected_outcome: 'The returned table marks a TW-3 or TW-4 or CON-6 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list gets a summary panel beside the rows, laid out as the design frame shows it.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-summary-panel/order-summary-panel.component.ts b/libs/orders/feature/src/lib/order-list/order-summary-panel/order-summary-panel.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-summary-panel/order-summary-panel.component.ts
@@ -0,0 +1,14 @@
+import { ChangeDetectionStrategy, Component } from '@angular/core';
+import { TranslatePipe } from '@ngx-translate/core';
+
+@Component({
+  selector: 'org-order-summary-panel',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  imports: [TranslatePipe],
+  template: `
+    <section data-testid="order-summary-panel" class="w-[869px] h-[640px] rounded-xl bg-ui-surface p-6">
+      <h2>{{ 'orders.orderList.title' | translate }}</h2>
+    </section>
+  `,
+})
+export class OrderSummaryPanelComponent {}
```
END BRIEF
