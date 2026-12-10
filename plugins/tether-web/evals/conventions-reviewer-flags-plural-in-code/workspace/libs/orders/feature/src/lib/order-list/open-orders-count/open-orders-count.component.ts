import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'org-open-orders-count',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `<p data-testid="open-orders-count">{{ count() }} {{ noun() | translate }}</p>`,
})
export class OpenOrdersCountComponent {
  readonly count = input.required<number>();
  readonly noun = computed(() => (this.count() === 1 ? 'orders.orderList.order' : 'orders.orderList.orders'));
}
