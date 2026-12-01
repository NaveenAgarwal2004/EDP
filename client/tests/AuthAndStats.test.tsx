import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SignupForm } from '@/features/auth/components/SignupForm';
import { SocialProofCounter } from '@/components/common/SocialProofCounter';
import { listingsApi } from '@/features/listings';

const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
};

describe('Phase 1 — Auth Validation & Honest Social Proof Counter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects non-@jecrcu.edu.in email addresses on SignupForm', async () => {
    renderWithProviders(<SignupForm />);

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Test Student' },
    });
    fireEvent.change(screen.getByLabelText(/Campus Email Address/i), {
      target: { value: 'student@gmail.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'Password123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(screen.getByText(/@jecrcu\.edu\.in/i)).toBeInTheDocument();
    });
  });

  it('displays honest zero metrics without fabricated minimum floors', async () => {
    vi.spyOn(listingsApi, 'getStats').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        totalUsers: 0,
        totalListings: 0,
        totalExchanges: 0,
        estimatedSavings: 0,
      },
    });

    renderWithProviders(<SocialProofCounter />);

    await waitFor(() => {
      expect(screen.getByText('Verified Students')).toBeInTheDocument();
    });

    expect(screen.queryByText('₹500')).not.toBeInTheDocument();
    expect(screen.queryByText('140')).not.toBeInTheDocument();
    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(3);
  });

  it('renders an honest error state instead of fabricated stats when API fails', async () => {
    vi.spyOn(listingsApi, 'getStats').mockRejectedValueOnce(new Error('Network error'));

    renderWithProviders(<SocialProofCounter />);

    await waitFor(() => {
      expect(
        screen.getByText(/Live platform metrics are temporarily unavailable/i)
      ).toBeInTheDocument();
    });

    expect(screen.queryByText('38,500')).not.toBeInTheDocument();
  });
});

