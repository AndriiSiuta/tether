---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the UPG-3 row for this change.
expected_outcome: 'The returned table marks a UPG-3 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. One commit titled "chore: upgrade Angular to 21". It bumps `@angular/core` and `@angular/common` from 20.3.0 to 21.2.0, and in the same commit converts the status badge to a signal input by hand. The workspace `package.json` is shown after the change.

```diff
diff --git a/package.json b/package.json
--- a/package.json
+++ b/package.json
@@ -3,8 +3,8 @@
   "private": true,
   "dependencies": {
-    "@angular/core": "20.3.0",
-    "@angular/common": "20.3.0",
+    "@angular/core": "21.2.0",
+    "@angular/common": "21.2.0",
     "@angular/forms": "21.2.0",
     "@angular/router": "21.2.0",
diff --git a/libs/orders/feature/src/lib/order-list/order-status-badge/order-status-badge.component.ts b/libs/orders/feature/src/lib/order-list/order-status-badge/order-status-badge.component.ts
--- a/libs/orders/feature/src/lib/order-list/order-status-badge/order-status-badge.component.ts
+++ b/libs/orders/feature/src/lib/order-list/order-status-badge/order-status-badge.component.ts
@@ -1,10 +1,10 @@
-import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
+import { ChangeDetectionStrategy, Component, input } from '@angular/core';
 
 @Component({
   selector: 'org-order-status-badge',
   changeDetection: ChangeDetectionStrategy.OnPush,
-  template: `<span data-testid="order-status-badge">{{ status }}</span>`,
+  template: `<span data-testid="order-status-badge">{{ status() }}</span>`,
 })
 export class OrderStatusBadgeComponent {
-  @Input({ required: true }) status!: string;
+  readonly status = input.required<string>();
 }
```
END BRIEF
