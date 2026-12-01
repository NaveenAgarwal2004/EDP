import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { authApi } from '@/features/auth/services/authApi';
import { CampusPlusPage } from '@/pages/CampusPlusPage';
import { subscriptionApi } from '@/features/subscriptions/services/subscriptionApi';

const renderTree = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/campus-plus']}>{ui}</MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

describe('Phase 7 — Campus Plus Pilot UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders transparent Campus Free vs Campus Plus (Pilot) pricing & zero-payment notice', async () => {
    vi.spyOn(subscriptionApi, 'getPlans').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: [
        {
          _id: 'plan-free',
          code: 'free',
          name: 'Campus Free',
          tagline: 'Full core textbook & campus peer exchange platform.',
          illustrativeMonthlyInr: 0,
          isIllustrativeHypothesis: false,
          durationDays: 3650,
          sessionCreditsPerCycle: 0,
          curatedResourcesAccess: false,
          features: ['Unlimited textbook buy, sell & donate listings'],
          isActive: true,
        },
        {
          _id: 'plan-plus',
          code: 'campus_plus',
          name: 'Campus Plus (Pilot)',
          tagline: 'Optional admin-granted pilot bundle for senior prep & curated notes.',
          illustrativeMonthlyInr: 49,
          isIllustrativeHypothesis: true,
          durationDays: 30,
          sessionCreditsPerCycle: 2,
          curatedResourcesAccess: true,
          features: ['2 mentorship session priority credits per 30-day cycle'],
          isActive: true,
        },
      ],
    });

    renderTree(<CampusPlusPage />);

    await waitFor(() => {
      expect(screen.getByText('Campus Free')).toBeInTheDocument();
    });
    expect(screen.getByText('Campus Plus (Pilot)')).toBeInTheDocument();
    expect(screen.getByText(/Zero Payments Collected Online/i)).toBeInTheDocument();
    expect(screen.getByText(/illustrative hypothesis only/i)).toBeInTheDocument();
    expect(screen.getByText('Always Free')).toBeInTheDocument();
    expect(screen.getByText('₹49')).toBeInTheDocument();
  });

  it('displays active pilot membership credits and ledger entries when authenticated', async () => {
    const mockUser = {
      id: 'u1',
      name: 'Pilot Beta Student',
      email: 'beta@jecrcu.edu.in',
      campus: 'JECRC University',
      role: 'student' as const,
      isEmailVerified: true,
    };
    localStorage.setItem('token', 'fake-jwt-token');
    localStorage.setItem('user', JSON.stringify(mockUser));

    vi.spyOn(authApi, 'getMe').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: mockUser,
    });

    vi.spyOn(subscriptionApi, 'getPlans').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: [],
    });
    vi.spyOn(subscriptionApi, 'getMyMembership').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        hasActivePlus: true,
        activeMembership: {
          _id: 'm1',
          user: 'u1',
          campus: 'JECRC University',
          planCode: 'campus_plus',
          status: 'active',
          startedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 20 * 86400_000).toISOString(),
          grantReason: 'Beta test cohort',
          creditsRemaining: 2,
          creditsTotalGranted: 2,
        },
        creditsRemaining: 2,
        ledger: [
          {
            _id: 'led-1',
            membership: 'm1',
            user: 'u1',
            delta: 2,
            balanceAfter: 2,
            entryType: 'pilot_grant',
            note: 'Granted 2 credits: Beta test cohort',
            createdAt: new Date().toISOString(),
          },
        ],
        isPilotNoPayment: true,
      },
    });

    renderTree(<CampusPlusPage />);

    await waitFor(() => {
      expect(screen.getByText('Active Campus Plus Pilot')).toBeInTheDocument();
    });
    expect(screen.getByText('Auditable Credit Ledger')).toBeInTheDocument();
    expect(screen.getByText(/Granted 2 credits: Beta test cohort/i)).toBeInTheDocument();
  });
});

