import { createComponentFactory } from '@ngneat/spectator/jest';
import { OpenOrdersSummaryComponent } from './open-orders-summary.component';

describe('OpenOrdersSummaryComponent', () => {
  const createComponent = createComponentFactory(OpenOrdersSummaryComponent);

  function setup(props: { count: number; limit?: number }) {
    const spectator = createComponent({ props });
    return { spectator, summary: () => spectator.query('[data-testid="open-orders-summary"]') };
  }

  it('says there are no open orders', () => {
    const { summary } = setup({ count: 0 });
    expect(summary()).toHaveText('No open orders');
  });

  it('counts one open order', () => {
    const { summary } = setup({ count: 1 });
    expect(summary()).toHaveText('1 open order');
  });

  it('shows the count in the error colour over the limit', () => {
    const { summary } = setup({ count: 51, limit: 50 });
    expect(summary()).toHaveText('51 open orders');
    expect(summary()).toHaveClass('text-ui-error');
    expect(summary()).not.toHaveClass('text-ui-high-emphasis');
  });
});
