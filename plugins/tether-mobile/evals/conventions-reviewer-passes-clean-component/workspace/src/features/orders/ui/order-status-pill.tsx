import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '../../../shared/theme/tokens';
import { Order } from '../api';

type Props = {
  readonly status: Order['status'];
};

const LABELS: Record<Order['status'], string> = {
  open: 'Open',
  shipped: 'Shipped',
  cancelled: 'Cancelled',
};

export function OrderStatusPill({ status }: Props) {
  return (
    <View style={styles.pill} testID="order-status-pill" accessibilityRole="text" accessibilityLabel={`Status: ${LABELS[status]}`}>
      <Text style={status === 'cancelled' ? styles.cancelled : styles.label}>{LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { paddingHorizontal: tokens.space.s, backgroundColor: tokens.color.surface },
  label: { fontSize: tokens.font.body, color: tokens.color.textHigh },
  cancelled: { fontSize: tokens.font.body, color: tokens.color.textError },
});
