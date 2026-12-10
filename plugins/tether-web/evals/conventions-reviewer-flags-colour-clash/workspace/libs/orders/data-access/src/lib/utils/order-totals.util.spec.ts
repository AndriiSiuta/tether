import { Order, OrderStatus } from '../models/order.model';
import { openOrdersTotal } from './order-totals.util';

function order(id: string, status: OrderStatus, total: number): Order {
  return { id, status, total };
}

describe('openOrdersTotal', () => {
  it('sums the totals of open orders', () => {
    expect(openOrdersTotal([order('o-1', 'open', 120), order('o-2', 'open', 30)])).toBe(150);
  });

  it('leaves shipped and cancelled orders out', () => {
    expect(
      openOrdersTotal([order('o-1', 'open', 120), order('o-2', 'shipped', 80), order('o-3', 'cancelled', 40)]),
    ).toBe(120);
  });

  it('is zero for an empty list', () => {
    expect(openOrdersTotal([])).toBe(0);
  });
});
