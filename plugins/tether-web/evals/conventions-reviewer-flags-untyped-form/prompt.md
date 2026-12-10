---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the FORM-1 row for an untyped form built with UntypedFormBuilder.
expected_outcome: 'The returned table marks a FORM-1 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list gains a small form to add a reference note to an order.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-reference-form/order-reference-form.component.ts b/libs/orders/feature/src/lib/order-list/order-reference-form/order-reference-form.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-reference-form/order-reference-form.component.ts
@@ -0,0 +1,18 @@
+import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
+import { ReactiveFormsModule, UntypedFormBuilder, Validators } from '@angular/forms';
+import { TranslatePipe } from '@ngx-translate/core';
+
+@Component({
+  selector: 'org-order-reference-form',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  imports: [ReactiveFormsModule, TranslatePipe],
+  template: `
+    <form [formGroup]="form" data-testid="order-reference-form">
+      <label for="order-reference">{{ 'orders.orderList.title' | translate }}</label>
+      <input id="order-reference" formControlName="reference" data-testid="order-reference" />
+    </form>
+  `,
+})
+export class OrderReferenceFormComponent {
+  readonly form = inject(UntypedFormBuilder).group({ reference: [null, Validators.required] });
+}
```
END BRIEF
