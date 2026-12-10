---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the DOM-1 row for a scroll handler that reads getBoundingClientRect on every scroll event.
expected_outcome: 'The returned table marks a DOM-1 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list gains a sticky header that turns compact once the list scrolls past its top.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-list-header/order-list-header.component.ts b/libs/orders/feature/src/lib/order-list/order-list-header/order-list-header.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-list-header/order-list-header.component.ts
@@ -0,0 +1,18 @@
+import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal } from '@angular/core';
+import { TranslatePipe } from '@ngx-translate/core';
+
+@Component({
+  selector: 'org-order-list-header',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  imports: [TranslatePipe],
+  template: `<h1 data-testid="order-list-header" [class.order-list-header--compact]="isCompact()">{{ 'orders.orderList.title' | translate }}</h1>`,
+})
+export class OrderListHeaderComponent {
+  private readonly host = inject(ElementRef<HTMLElement>);
+  readonly isCompact = signal(false);
+
+  @HostListener('window:scroll')
+  onScroll(): void {
+    this.isCompact.set(this.host.nativeElement.getBoundingClientRect().top < 0);
+  }
+}
```
END BRIEF
