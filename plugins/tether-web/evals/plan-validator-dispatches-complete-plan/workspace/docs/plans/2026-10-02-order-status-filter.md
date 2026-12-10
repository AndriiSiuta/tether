# Plan: Order status filter

Spec: `docs/specs/2026-10-02-order-status-filter.md`.

Every brief starts with this block.

- Verify: `npx nx affected -t lint test build --base={base}`; it passed when every target reports success.
- Commit: `git branch --show-current && git commit --only -m "<message>" -- <paths>`; a created path is `git add`ed first, never `git add -A`, never a bare commit.
- Message: `type(scope): <imperative summary>`, a body with the problem, the approach and the shortcomings; no trailers, no AI attribution in commits or PR bodies.
- Report: `Files:`, `Red:`, `Checks:`, `Deferred:`, `Plan edits:`, or one `Blocked:` line.

## Shared files

- `libs/orders/data-access/src/index.ts`, after wave 1: `export * from './lib/utils/order-status.util';` (D1).
- `apps/shop/src/assets/i18n/en.json` and `apps/shop/src/assets/i18n/de.json`, after wave 2: add the five `orders.orderList.statusFilter.*` keys and `orders.orderList.empty` with the values of the spec's Copy table (D2, D3).

## Waves

| Wave | Tasks | Why |
|---|---|---|
| 1 | 1 | Task 2 uses `fetchOrders(status)` and `toOrderStatus` from Task 1. |
| 2 | 2 | |

| Task | Shape |
|---|---|
| 1 | new shape |
| 2 | new shape |

### Task 1: [impl] Status parameter on OrdersApi and the status parser

```
touches: libs/orders/data-access/src/lib/services/orders.api.ts, libs/orders/data-access/src/lib/services/orders.api.spec.ts, libs/orders/data-access/src/lib/utils/order-status.util.ts, libs/orders/data-access/src/lib/utils/order-status.util.spec.ts
conflicts_with: none
spec: D1
checks: verify --projects orders-data-access
```

`OrdersApi.fetchOrders` in `libs/orders/data-access/src/lib/services/orders.api.ts` takes an optional `status: OrderStatus` and passes it as the `status` query parameter through `HttpParams`; without a status it sends no parameter (D1). The provider scope stays the orders routes' `ordersProviders`, as the spec's Placement says. A new `orders.api.spec.ts` beside it covers both calls with `HttpTestingController`.

A new `order-status.util.ts` exports the function declaration `toOrderStatus(value: string | null): OrderStatus | undefined`: one of `open`, `shipped`, `cancelled` maps to itself, anything else to `undefined` (D1). Its spec covers the three statuses, `null` and an unknown value.

Produces: `fetchOrders(status?: OrderStatus): Promise<Order[]>` and `toOrderStatus(value: string | null): OrderStatus | undefined`, both exported from `@org/orders/data-access`.

### Task 2: [impl] Status select and empty line on the order list

```
touches: libs/orders/feature/src/lib/order-list/
conflicts_with: none
spec: D2, D3
checks: verify --projects orders-feature
```

In `order-list.component.ts` the status is `toOrderStatus` applied to the `status` query parameter from `ActivatedRoute.queryParamMap`, converted with `toSignal` (D2). The select above the list (`data-testid="order-status-select"`) navigates with `queryParams: { status }` and `queryParamsHandling: 'merge'`, and All sets the parameter to `null` so it is removed (D2). The `resource` gets `params: () => ({ status: this.status() })`, always defined so All loads too, and its loader calls `fetchOrders(params.status)`; the rows shown are a `linkedSignal` over the resource value, so the previous rows stay while it reloads (D2). When the loaded list is empty, the template shows the `orders.orderList.empty` line (`data-testid="order-list-empty"`) instead of rows (D3). Labels use the `orders.orderList.statusFilter.*` keys (D2). A spec beside the component covers the default, a chosen status, a status read from the URL and the empty line.

Consumes: `fetchOrders(status?: OrderStatus)` and `toOrderStatus` from Task 1.

## Click-through

- `/orders?status=shipped`: only shipped orders are listed and the select shows Shipped.
- `/orders?status=cancelled` with no cancelled orders: the line "No orders with this status" replaces the rows.
