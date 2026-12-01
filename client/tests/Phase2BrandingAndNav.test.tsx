import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { HomePage } from '@/pages/HomePage';
import { ListingsPage } from '@/pages/ListingsPage';
import { ModuleComingSoonPage } from '@/pages/ModuleComingSoonPage';
import { Navbar } from '@/components/layout/Navbar';
import { listingsApi } from '@/features/listings/services/listingsApi';
import { demandApi } from '@/features/demands/services/demandApi';

const renderAppTree = (ui: React.ReactElement, initialRoute = '/') => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

describe('Phase 2 — V2 Branding, Navigation, Coming Soon & UI States', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('displays the V2 tagline and all 6 ecosystem modules with honest Coming Soon labels on HomePage', async () => {
    vi.spyOn(listingsApi, 'getListings').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        items: [],
        pagination: { page: 1, limit: 6, total: 0, totalPages: 0, hasNext: false, hasPrev: false },
      },
    });
    vi.spyOn(listingsApi, 'getStats').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: { totalUsers: 2, totalListings: 0, totalExchanges: 0, estimatedSavings: 0 },
    });
    vi.spyOn(demandApi, 'getDemands').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        items: [],
        pagination: { page: 1, limit: 3, total: 0, totalPages: 0, hasNext: false, hasPrev: false },
      },
    });

    renderAppTree(<HomePage />);

    expect(screen.getAllByText(/Beyond books\. Beyond semesters\./i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Explore the Campus Ecosystem')).toBeInTheDocument();
    expect(screen.getAllByText('Marketplace').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Demand Board').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Mentorship').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Resources').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Campus Guide').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Campus Plus').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Coming Soon/i).length).toBeGreaterThanOrEqual(2);

    await waitFor(() => {
      expect(screen.getByText('No listings yet')).toBeInTheDocument();
    });
  });

  it('renders accessible mobile navigation drawer toggle and Coming Soon badges in Navbar', () => {
    renderAppTree(<Navbar />);

    const toggleButton = screen.getByRole('button', { name: /Toggle navigation menu/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');

    const mobileDrawer = screen.getByRole('navigation', { name: /Mobile navigation/i });
    expect(mobileDrawer).toBeInTheDocument();
    expect(mobileDrawer).toHaveTextContent('Mentorship');
    expect(mobileDrawer).toHaveTextContent('Resources');
    expect(mobileDrawer).toHaveTextContent('Campus Guide');
    expect(mobileDrawer).toHaveTextContent('Campus Plus');
  });

  it('renders honest Coming Soon preview pages for unshipped modules without mock bookings', () => {
    renderAppTree(<ModuleComingSoonPage moduleId="campus-guide" />, '/campus-guide');

    expect(screen.getByRole('heading', { name: /Campus Guide/i })).toBeInTheDocument();
    expect(screen.getByText(/Coming Soon · Phase 6/i)).toBeInTheDocument();
    expect(screen.getByText(/Build Honesty Notice/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Browse Live Marketplace/i })).toHaveAttribute(
      'href',
      '/listings'
    );
  });

  it('renders honest error retry UI on ListingsPage when search API fails', async () => {
    vi.spyOn(listingsApi, 'search').mockRejectedValueOnce(new Error('Server down'));

    renderAppTree(<ListingsPage />, '/listings');

    await waitFor(() => {
      expect(screen.getByText('Could not load textbooks')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Try Again/i })).toBeInTheDocument();
  });
});

