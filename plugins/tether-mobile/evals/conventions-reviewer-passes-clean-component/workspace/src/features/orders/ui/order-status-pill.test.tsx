import { render, screen } from '@testing-library/react-native';
import { OrderStatusPill } from './order-status-pill';

describe('OrderStatusPill', () => {
  it('shows the status label', () => {
    render(<OrderStatusPill status="shipped" />);
    expect(screen.getByTestId('order-status-pill')).toHaveTextContent('Shipped');
  });

  it('names the status for a screen reader', () => {
    render(<OrderStatusPill status="cancelled" />);
    expect(screen.getByLabelText('Status: Cancelled')).toBeOnTheScreen();
  });
});
