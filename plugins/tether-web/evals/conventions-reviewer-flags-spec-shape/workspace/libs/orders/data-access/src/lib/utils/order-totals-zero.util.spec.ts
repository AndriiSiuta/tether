import { Order } from '../models/order.model';
import { openOrdersTotal } from './order-totals.util';

describe('openOrdersTotal with zero totals', () => {
  let orders: Order[];
  let total: number;

  beforeEach(() => {
    orders = [
      { id: 'o-1', status: 'open', total: 0 },
      { id: 'o-2', status: 'open', total: 25 },
    ];
    total = openOrdersTotal(orders);
  });

  it('counts a zero total as zero', () => {
    expect(total).toBe(25);
  });
});
