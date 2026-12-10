---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the PNG-3 row for this change.
expected_outcome: 'The returned table marks a PNG-3 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list gets a smaller Export button above the table, as the design frame shows it.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-actions/order-actions.component.ts b/libs/orders/feature/src/lib/order-list/order-actions/order-actions.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-actions/order-actions.component.ts
@@ -0,0 +1,19 @@
+import { ChangeDetectionStrategy, Component, output } from '@angular/core';
+import { Button } from 'primeng/button';
+
+@Component({
+  selector: 'org-order-actions',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  imports: [Button],
+  template: `<p-button data-testid="order-export" label="Export" (onClick)="exported.emit()" />`,
+  styles: `
+    :host ::ng-deep .p-button {
+      padding: 2px 6px !important;
+      font-size: 11px;
+      border-radius: 2px;
+    }
+  `,
+})
+export class OrderActionsComponent {
+  readonly exported = output<void>();
+}
```
END BRIEF
