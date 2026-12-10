---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer passes a clean change that uses a template ICU plural, a both-sided state class and a signal written from a timer.
expected_outcome: 'No row is marked fail; the final line is `Verdict: pass`.'
tags: [rules, clean, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The order list header shows how many orders are open, in the error colour once the count passes a limit. The project has no translation layer (English copy only). The colour tokens are in `tailwind.config.js`.

```diff
diff --git a/libs/orders/feature/src/lib/order-list/open-orders-summary/open-orders-summary.component.ts b/libs/orders/feature/src/lib/order-list/open-orders-summary/open-orders-summary.component.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/open-orders-summary/open-orders-summary.component.ts
@@ -0,0 +1,21 @@
+import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
+
+@Component({
+  selector: 'org-open-orders-summary',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+  template: `
+    <p
+      data-testid="open-orders-summary"
+      class="text-sm"
+      [class.text-ui-high-emphasis]="!isOverLimit()"
+      [class.text-ui-error]="isOverLimit()"
+    >
+      {count(), plural, =0 {No open orders} =1 {1 open order} other {{{ count() }} open orders}}
+    </p>
+  `,
+})
+export class OpenOrdersSummaryComponent {
+  readonly count = input.required<number>();
+  readonly limit = input(50);
+  readonly isOverLimit = computed(() => this.count() > this.limit());
+}
diff --git a/libs/orders/feature/src/lib/order-list/open-orders-summary/open-orders-summary.component.spec.ts b/libs/orders/feature/src/lib/order-list/open-orders-summary/open-orders-summary.component.spec.ts
new file mode 100644
--- /dev/null
+++ b/libs/orders/feature/src/lib/order-list/open-orders-summary/open-orders-summary.component.spec.ts
@@ -0,0 +1,28 @@
+import { createComponentFactory } from '@ngneat/spectator/jest';
+import { OpenOrdersSummaryComponent } from './open-orders-summary.component';
+
+describe('OpenOrdersSummaryComponent', () => {
+  const createComponent = createComponentFactory(OpenOrdersSummaryComponent);
+
+  function setup(props: { count: number; limit?: number }) {
+    const spectator = createComponent({ props });
+    return { spectator, summary: () => spectator.query('[data-testid="open-orders-summary"]') };
+  }
+
+  it('says there are no open orders', () => {
+    const { summary } = setup({ count: 0 });
+    expect(summary()).toHaveText('No open orders');
+  });
+
+  it('counts one open order', () => {
+    const { summary } = setup({ count: 1 });
+    expect(summary()).toHaveText('1 open order');
+  });
+
+  it('shows the count in the error colour over the limit', () => {
+    const { summary } = setup({ count: 51, limit: 50 });
+    expect(summary()).toHaveText('51 open orders');
+    expect(summary()).toHaveClass('text-ui-error');
+    expect(summary()).not.toHaveClass('text-ui-high-emphasis');
+  });
+});
```
END BRIEF
