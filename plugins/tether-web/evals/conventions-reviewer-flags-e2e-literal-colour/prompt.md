---
plugins: ["../..", "../../../tether-nx"]
description: The conventions reviewer fails the E2E-7 row for this change.
expected_outcome: 'The returned table marks a E2E-7 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-web:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. An e2e spec for the order form: saving without a reference must show the reference field as invalid. The design uses the `--color-error` token for invalid fields.

```diff
diff --git a/apps/orders-e2e/src/order-reference-required.spec.ts b/apps/orders-e2e/src/order-reference-required.spec.ts
new file mode 100644
--- /dev/null
+++ b/apps/orders-e2e/src/order-reference-required.spec.ts
@@ -0,0 +1,10 @@
+import { expect, test } from '@playwright/test';
+
+test('an order without a reference shows the field as invalid', async ({ page }) => {
+  await page.goto('/orders/new');
+  await page.getByRole('button', { name: 'Save order' }).click();
+
+  await expect(page.getByText('Reference is required')).toBeVisible();
+  await expect(page.getByLabel('Reference')).toHaveCSS('border-color', 'rgb(220, 38, 38)');
+  await expect(page.getByText('Order reference')).toHaveCSS('color', 'rgb(220, 38, 38)');
+});
```
END BRIEF
