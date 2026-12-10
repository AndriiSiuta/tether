import { httpClient } from '../../core/http-client';

export interface Order {
  readonly id: string;
  readonly reference: string;
  readonly status: 'open' | 'shipped' | 'cancelled';
}

export async function fetchOrders(): Promise<readonly Order[]> {
  const response = await httpClient.get<Order[]>('/orders');
  return response.data;
}
