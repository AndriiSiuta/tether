import { Injectable, signal } from '@angular/core';

export type OrderListDensity = 'comfortable' | 'compact';

@Injectable({ providedIn: 'root' })
export class OrderListDensityService {
  readonly density = signal<OrderListDensity>((localStorage.getItem('orderListDensity') as OrderListDensity) ?? 'comfortable');

  setDensity(density: OrderListDensity): void {
    this.density.set(density);
    localStorage.setItem('orderListDensity', density);
  }
}
