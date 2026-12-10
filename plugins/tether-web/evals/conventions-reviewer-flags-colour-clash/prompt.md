---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the TW-11 row for a title that carries a fixed text colour and a conditional error colour on the same element.
expected_outcome: 'The returned table marks a TW-11 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list shows the order reference as a large title that turns red when the reference is invalid.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-reference-title/order-reference-title.component.ts b/libs/orders/feature/src/lib/order-list/order-reference-title/order-reference-title.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-reference-title/order-reference-title.component.ts
@@ -0,0 +1,19 @@
+import { ChangeDetectionStrategy, Component, input } from '@angular/core';
+
+@Component({
+  selector: 'org-order-reference-title',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  template: `
+    <span
+      data-testid="order-reference-title"
+      class="truncate text-3xl text-ui-high-emphasis"
+      [class.text-ui-error]="invalid()"
+    >
+      {{ reference() ?? '—' }}
+    </span>
+  `,
+})
+export class OrderReferenceTitleComponent {
+  readonly reference = input<string | null>(null);
+  readonly invalid = input(false);
+}
```
END BRIEF
