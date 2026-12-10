import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { Button } from 'primeng/button';

@Component({
  selector: 'org-order-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Button],
  template: `<p-button data-testid="order-export" label="Export" (onClick)="exported.emit()" />`,
  styles: `
    :host ::ng-deep .p-button {
      padding: 2px 6px !important;
      font-size: 11px;
      border-radius: 2px;
    }
  `,
})
export class OrderActionsComponent {
  readonly exported = output<void>();
}
