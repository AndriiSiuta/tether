import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'org-order-list-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `<h1 data-testid="order-list-header" [class.order-list-header--compact]="isCompact()">{{ 'orders.orderList.title' | translate }}</h1>`,
})
export class OrderListHeaderComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly isCompact = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    this.isCompact.set(this.host.nativeElement.getBoundingClientRect().top < 0);
  }
}
