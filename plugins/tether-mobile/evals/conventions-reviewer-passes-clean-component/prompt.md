---
plugins: ["../..", "../../../tether-rn"]
description: The mobile conventions reviewer passes a clean change, a typed screen component with tokens, accessibility labels, testIDs and its test.
expected_outcome: 'No row is marked fail; the final line is `Verdict: pass`.'
tags: [rules, clean, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-mobile:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. A presentational pill that shows an order's status in the order list. The app has no translation layer (English copy only).

```diff
diff --git a/src/features/orders/ui/order-status-pill.tsx b/src/features/orders/ui/order-status-pill.tsx
new file mode 100644
--- /dev/null
+++ b/src/features/orders/ui/order-status-pill.tsx
@@ -0,0 +1,27 @@
+import { StyleSheet, Text, View } from 'react-native';
+import { tokens } from '../../../shared/theme/tokens';
+import { Order } from '../api';
+
+type Props = {
+  readonly status: Order['status'];
+};
+
+const LABELS: Record<Order['status'], string> = {
+  open: 'Open',
+  shipped: 'Shipped',
+  cancelled: 'Cancelled',
+};
+
+export function OrderStatusPill({ status }: Props) {
+  return (
+    <View style={styles.pill} testID="order-status-pill" accessibilityRole="text" accessibilityLabel={`Status: ${LABELS[status]}`}>
+      <Text style={status === 'cancelled' ? styles.cancelled : styles.label}>{LABELS[status]}</Text>
+    </View>
+  );
+}
+
+const styles = StyleSheet.create({
+  pill: { paddingHorizontal: tokens.space.s, backgroundColor: tokens.color.surface },
+  label: { fontSize: tokens.font.body, color: tokens.color.textHigh },
+  cancelled: { fontSize: tokens.font.body, color: tokens.color.textError },
+});
diff --git a/src/features/orders/ui/order-status-pill.test.tsx b/src/features/orders/ui/order-status-pill.test.tsx
new file mode 100644
--- /dev/null
+++ b/src/features/orders/ui/order-status-pill.test.tsx
@@ -0,0 +1,14 @@
+import { render, screen } from '@testing-library/react-native';
+import { OrderStatusPill } from './order-status-pill';
+
+describe('OrderStatusPill', () => {
+  it('shows the status label', () => {
+    render(<OrderStatusPill status="shipped" />);
+    expect(screen.getByTestId('order-status-pill')).toHaveTextContent('Shipped');
+  });
+
+  it('names the status for a screen reader', () => {
+    render(<OrderStatusPill status="cancelled" />);
+    expect(screen.getByLabelText('Status: Cancelled')).toBeOnTheScreen();
+  });
+});
```
END BRIEF
