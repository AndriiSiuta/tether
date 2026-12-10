---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the SSR-1 row for this change.
expected_outcome: 'The returned table marks a SSR-1 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list remembers the row density the user picked. The app renders on the server with `@angular/ssr` (see `package.json`).

```diff
diff --git a/libs/orders/feature/src/lib/order-list/order-list-density/order-list-density.service.ts b/libs/orders/feature/src/lib/order-list/order-list-density/order-list-density.service.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/order-list-density/order-list-density.service.ts
@@ -0,0 +1,13 @@
+import { Injectable, signal } from '@angular/core';
+
+export type OrderListDensity = 'comfortable' | 'compact';
+
+@Injectable({ providedIn: 'root' })
+export class OrderListDensityService {
+  readonly density = signal<OrderListDensity>((localStorage.getItem('orderListDensity') as OrderListDensity) ?? 'comfortable');
+
+  setDensity(density: OrderListDensity): void {
+    this.density.set(density);
+    localStorage.setItem('orderListDensity', density);
+  }
+}
```
END BRIEF
