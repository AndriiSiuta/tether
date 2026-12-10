import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'org-order-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-testid="order-status-badge">{{ status() }}</span>`,
})
export class OrderStatusBadgeComponent {
  readonly status = input.required<string>();
}
