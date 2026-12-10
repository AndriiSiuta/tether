import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule, UntypedFormBuilder, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'org-order-reference-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe],
  template: `
    <form [formGroup]="form" data-testid="order-reference-form">
      <label for="order-reference">{{ 'orders.orderList.title' | translate }}</label>
      <input id="order-reference" formControlName="reference" data-testid="order-reference" />
    </form>
  `,
})
export class OrderReferenceFormComponent {
  readonly form = inject(UntypedFormBuilder).group({ reference: [null, Validators.required] });
}
