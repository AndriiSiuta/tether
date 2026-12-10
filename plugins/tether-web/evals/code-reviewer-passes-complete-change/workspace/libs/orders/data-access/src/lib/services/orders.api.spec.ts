import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Order } from '../models/order.model';
import { OrdersApi } from './orders.api';

describe('OrdersApi', () => {
  const open: Order = { id: 'o-1', status: 'open', total: 120 };
  const shipped: Order = { id: 'o-2', status: 'shipped', total: 80 };
  const cancelled: Order = { ...open, status: 'cancelled' };

  function setup() {
    TestBed.configureTestingModule({
      providers: [OrdersApi, provideHttpClient(), provideHttpClientTesting()],
    });
    return { api: TestBed.inject(OrdersApi), http: TestBed.inject(HttpTestingController) };
  }

  it('cancels an order and resolves with the updated order', async () => {
    const { api, http } = setup();

    const result = api.cancelOrder('o-1');
    const request = http.expectOne('/api/orders/o-1/cancel');
    expect(request.request.method).toBe('POST');
    request.flush(cancelled);

    await expect(result).resolves.toEqual(cancelled);
    http.verify();
  });

  it('sends the status as a query parameter', async () => {
    const { api, http } = setup();

    const result = api.fetchOrders('shipped');
    const request = http.expectOne((req) => req.url === '/api/orders');
    expect(request.request.params.get('status')).toBe('shipped');
    request.flush([shipped]);

    await expect(result).resolves.toEqual([shipped]);
    http.verify();
  });

  it('sends no status parameter without a status', async () => {
    const { api, http } = setup();

    const result = api.fetchOrders();
    const request = http.expectOne((req) => req.url === '/api/orders');
    expect(request.request.params.has('status')).toBe(false);
    request.flush([open, shipped]);

    await expect(result).resolves.toEqual([open, shipped]);
    http.verify();
  });
});
