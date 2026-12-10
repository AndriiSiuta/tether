---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the MAT-3 row for this change.
expected_outcome: 'The returned table marks a MAT-3 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list gets a search field built with Angular Material.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-search/order-search.component.ts b/libs/orders/feature/src/lib/order-list/order-search/order-search.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-search/order-search.component.ts
@@ -0,0 +1,21 @@
+import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
+import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
+import { MatFormFieldModule } from '@angular/material/form-field';
+import { MatInputModule } from '@angular/material/input';
+
+@Component({
+  selector: 'org-order-search',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
+  template: `
+    <mat-form-field data-testid="order-search">
+      <input matInput placeholder="Search orders" [formControl]="query" />
+    </mat-form-field>
+    @if (query.invalid && query.touched) {
+      <span class="text-ui-error">Type at least 3 characters</span>
+    }
+  `,
+})
+export class OrderSearchComponent {
+  readonly query = inject(NonNullableFormBuilder).control('', [Validators.minLength(3)]);
+}
```
END BRIEF
