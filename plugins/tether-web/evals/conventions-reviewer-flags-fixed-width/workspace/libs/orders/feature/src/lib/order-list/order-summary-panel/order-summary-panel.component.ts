import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'org-order-summary-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `
    <section data-testid="order-summary-panel" class="w-[869px] h-[640px] rounded-xl bg-ui-surface p-6">
      <h2>{{ 'orders.orderList.title' | translate }}</h2>
    </section>
  `,
})
export class OrderSummaryPanelComponent {}
