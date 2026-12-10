import { DestroyRef, Directive, ElementRef, NgZone, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({ selector: '[orgOrderListScroll]' })
export class OrderListScrollDirective {
  private readonly host = inject(ElementRef<HTMLElement>);

  constructor() {
    inject(NgZone)
      .onStable.pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.host.nativeElement.lastElementChild?.scrollIntoView({ block: 'end' }));
  }
}
