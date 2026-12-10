import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Order, OrderStatus } from '../models/order.model';

@Injectable()
export class OrdersApi {
  private readonly http = inject(HttpClient);

  fetchOrders(status?: OrderStatus): Promise<Order[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return firstValueFrom(this.http.get<Order[]>('/api/orders', { params }));
  }

  cancelOrder(id: string): Promise<Order> {
    return firstValueFrom(this.http.post<Order>(`/api/orders/${id}/cancel`, {}));
  }
}
