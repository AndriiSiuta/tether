# Spectator with Vitest

New Angular 21+ workspaces default to Vitest (angular.dev/guide/testing). The `JEST-*` rules hold unchanged; only the names below differ. The Vitest entry point is `@ngneat/spectator/vitest`, published from Spectator 19.6 (present in 19.6.0, absent from 19.0.0; 22.1.0 checked) and exporting `createSpyObject` and `mockProvider`.

| Jest | Vitest |
|---|---|
| `import { createComponentFactory, mockProvider } from '@ngneat/spectator/jest'` | `import { createComponentFactory, mockProvider } from '@ngneat/spectator/vitest'` |
| `jest.fn()`, `jest.spyOn(obj, 'm')` | `vi.fn()`, `vi.spyOn(obj, 'm')` (import `vi` from `vitest` unless `globals: true`) |
| `jest.useFakeTimers()`, `jest.advanceTimersByTime(ms)` | `vi.useFakeTimers()`, `vi.advanceTimersByTime(ms)` |
| `jest.mock('./x')` | `vi.mock('./x')`, hoisted the same way |
| `jest.Mocked<T>` | `Mocked<T>` from `vitest` |

## A component spec

```ts
import { createComponentFactory, mockProvider, Spectator } from '@ngneat/spectator/vitest';
import { describe, expect, it, vi } from 'vitest';
import { of } from 'rxjs';

describe('OrderListComponent', () => {
  const createComponent = createComponentFactory({
    component: OrderListComponent,
    providers: [mockProvider(OrdersApi, { fetchOrders: vi.fn(() => of(ORDERS_FIXTURE)) })],
  });

  async function setup(overrides: Partial<{ status: OrderStatus }> = {}) {
    const spectator: Spectator<OrderListComponent> = createComponent({ props: { status: 'open', ...overrides } });
    await spectator.fixture.whenStable();
    return { spectator, api: spectator.inject(OrdersApi) };
  }

  it('lists the open orders', async () => {
    const { spectator } = await setup();
    expect(spectator.queryAll('[data-testid="order-row"]')).toHaveLength(2);
  });
});
```

`setup()` is `JEST-10` with Vitest names. `await spectator.fixture.whenStable()` replaces `detectChanges()` in a zoneless workspace (`ZL-6`); `fakeAsync` needs zone.js, so a zoneless spec uses `vi.useFakeTimers()`.

## Migrating a suite

The Angular CLI's `@angular/build:unit-test` builder and the `refactor-jasmine-vitest` schematic are experimental: run them on a branch, one library at a time, and keep Jest and Vitest from running the same spec. In an Nx workspace check `npx nx g @nx/vite:configuration --help` (or the installed Nx docs) for the generator before naming options.
