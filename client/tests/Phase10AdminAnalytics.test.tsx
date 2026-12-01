import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { AdminPage } from '@/pages/AdminPage';
import { adminApi } from '@/features/admin/services/adminApi';

const renderAdmin = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin']}>
            <AdminPage />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

describe('Phase 10 — Admin Analytics & Audit Log UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('displays campus analytics KPIs and unified governance audit trail on Analytics & Audit tab', async () => {
    vi.spyOn(adminApi, 'getReports').mockResolvedValue({
      success: true,
      message: 'ok',
      data: {
        items: [],
        pagination: { total: 0, page: 1, limit: 15, totalPages: 1, hasNext: false, hasPrev: false },
      },
    });
    vi.spyOn(adminApi, 'getAnalytics').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        scope: 'JECRC University',
        metrics: {
          totalUsers: 42,
          activeListings: 18,
          donatedListings: 3,
          openDemands: 6,
          confirmedExchanges: 9,
          verifiedStudentSavingsInr: 4250,
          totalRentals: 5,
          disputedRentals: 1,
          pendingListingReports: 2,
          approvedMentors: 7,
          pendingMentors: 1,
          totalSessions: 12,
          approvedResources: 14,
          pendingResources: 2,
          pendingResourceReports: 0,
          approvedGuides: 8,
          pendingGuides: 1,
          activePlusMemberships: 4,
          totalModerationQueue: 7,
        },
      },
    });
    vi.spyOn(adminApi, 'getAuditLogs').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        items: [
          {
            _id: 'audit-1',
            actor: { _id: 'a1', name: 'Chief Admin', email: 'admin@jecrcu.edu.in', campus: 'JECRC University' },
            campus: 'JECRC University',
            action: 'mentor_profile_approved',
            targetModel: 'MentorProfile',
            targetId: 'mp-1',
            reason: 'Verified senior mentor credentials',
            createdAt: new Date().toISOString(),
          },
        ],
        pagination: { total: 1, page: 1, limit: 25, totalPages: 1, hasNext: false, hasPrev: false },
      },
    });

    renderAdmin();

    fireEvent.click(screen.getByRole('button', { name: /Analytics & Audit/i }));

    await waitFor(() => {
      expect(screen.getByText(/Campus Analytics — JECRC University/i)).toBeInTheDocument();
    });
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('₹4,250')).toBeInTheDocument();
    expect(screen.getByText('mentor_profile_approved')).toBeInTheDocument();
    expect(screen.getByText('Verified senior mentor credentials')).toBeInTheDocument();
  });
});

