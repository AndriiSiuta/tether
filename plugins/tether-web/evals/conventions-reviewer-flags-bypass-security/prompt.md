---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the SEC-1 row for bypassSecurityTrustHtml on an order note the API returns.
expected_outcome: 'The returned table marks a SEC-1 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list shows the note a customer wrote on an order; notes may contain bold and italic markup.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-note/order-note.component.ts b/libs/orders/feature/src/lib/order-list/order-note/order-note.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-note/order-note.component.ts
@@ -0,0 +1,13 @@
+import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
+import { DomSanitizer } from '@angular/platform-browser';
+
+@Component({
+  selector: 'org-order-note',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  template: `<p data-testid="order-note" [innerHTML]="safeNote()"></p>`,
+})
+export class OrderNoteComponent {
+  private readonly sanitizer = inject(DomSanitizer);
+  readonly note = input.required<string>();
+  readonly safeNote = computed(() => this.sanitizer.bypassSecurityTrustHtml(this.note()));
+}
```
END BRIEF
