---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the ZL-2 row for NgZone.onStable used to measure after render in a zoneless workspace.
expected_outcome: 'The returned table marks a ZL-2 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list scrolls the newest order into view after the list renders. The workspace runs zoneless (Angular 21, no zone.js in the polyfills).

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-list-scroll/order-list-scroll.directive.ts b/libs/orders/feature/src/lib/order-list/order-list-scroll/order-list-scroll.directive.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-list-scroll/order-list-scroll.directive.ts
@@ -0,0 +1,13 @@
+import { DestroyRef, Directive, ElementRef, NgZone, inject } from '@angular/core';
+import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
+
+@Directive({ selector: '[orgOrderListScroll]' })
+export class OrderListScrollDirective {
+  private readonly host = inject(ElementRef<HTMLElement>);
+
+  constructor() {
+    inject(NgZone)
+      .onStable.pipe(takeUntilDestroyed(inject(DestroyRef)))
+      .subscribe(() => this.host.nativeElement.lastElementChild?.scrollIntoView({ block: 'end' }));
+  }
+}
```
END BRIEF
