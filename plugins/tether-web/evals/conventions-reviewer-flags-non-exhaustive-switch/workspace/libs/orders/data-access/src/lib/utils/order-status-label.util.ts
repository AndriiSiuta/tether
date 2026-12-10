import { OrderStatus } from '../models/order.model';

export function orderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'open':
      return 'Open';
    case 'cancelled':
      return 'Cancelled';
    default:
      return '';
  }
}
