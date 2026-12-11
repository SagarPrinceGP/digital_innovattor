import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../src/App';

describe('Annapoorna Smart Lunch UI Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('loads sample data on Manager Dashboard and reconciles Kitchen 1 & Kitchen 2', async () => {
    render(<App />);

    // Wait for loading state to finish and sample data to appear
    await waitFor(() => {
      expect(screen.getByText('Hebbal Software Office')).toBeInTheDocument();
    });

    expect(screen.getByText('Saraswathipuram Bank Branch')).toBeInTheDocument();
    expect(screen.getByText('Law College Office')).toBeInTheDocument();
    expect(screen.getByText('Hospital Admin')).toBeInTheDocument();

    // Check KPI values (105 total, 85 veg, 20 non-veg)
    expect(screen.getByText('Total Accepted Boxes')).toBeInTheDocument();
    expect(screen.getAllByText('Veg Lunch Boxes').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Non-Veg Lunch Boxes').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Rejected Late Orders')).toBeInTheDocument();
    expect(screen.getAllByText('105').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('85').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('20').length).toBeGreaterThanOrEqual(1);

    // Switch to Kitchen 1
    fireEvent.click(screen.getByRole('button', { name: /Kitchen 1/i }));
    await waitFor(() => {
      expect(screen.getByText('Kitchen 1 Prep Sheet')).toBeInTheDocument();
    });
    expect(screen.getByText('Hospital Admin')).toBeInTheDocument();
    expect(screen.getByText('Saraswathipuram Bank Branch')).toBeInTheDocument();
    expect(screen.queryByText('Law College Office')).not.toBeInTheDocument();

    // Switch to Kitchen 2
    fireEvent.click(screen.getByRole('button', { name: /Switch to Kitchen 2/i }));
    await waitFor(() => {
      expect(screen.getByText('Kitchen 2 Prep Sheet')).toBeInTheDocument();
    });
    expect(screen.getByText('Hebbal Software Office')).toBeInTheDocument();
    expect(screen.queryByText('Law College Office')).not.toBeInTheDocument();
  });

  it('enforces 10:00 AM IST cutoff when placing an order via the Order Form', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Hebbal Software Office')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Place Office Order/i }));

    fireEvent.change(screen.getByLabelText(/Office Name/i), {
      target: { value: 'Mysore Palace Admin' },
    });
    fireEvent.change(screen.getByLabelText(/Contact Person/i), {
      target: { value: 'Deepak Hegde' },
    });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: '9845099887' },
    });

    // Switch to Custom Time mode and select 10:00 AM (Exact Reject)
    fireEvent.click(screen.getByRole('button', { name: /Custom Time/i }));
    fireEvent.click(screen.getByRole('button', { name: /10:00 AM \(Exact Reject\)/i }));

    fireEvent.click(screen.getByRole('button', { name: /Submit Order/i }));

    await waitFor(() => {
      expect(screen.getByText(/Order Rejected —/i)).toBeInTheDocument();
    });
  });
});
