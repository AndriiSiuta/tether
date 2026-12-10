import { Order } from '../models/order.model';

export function openOrdersTotal(orders: readonly Order[]): number {
  return orders.filter((order) => order.status === 'open').reduce((sum, order) => sum + order.total, 0);
}
