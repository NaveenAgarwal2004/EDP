import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { authApi } from '@/features/auth/services/authApi';
import { DashboardPage } from '@/pages/DashboardPage';
import { notificationApi } from '@/features/notifications/services/notificationApi';
import { listingsApi } from '@/features/listings/services/listingsApi';
import { demandApi } from '@/features/demands/services/demandApi';
import { rentalApi } from '@/features/rentals/services/rentalApi';
import { mentorshipApi } from '@/features/mentorship/services/mentorshipApi';
import { resourceApi } from '@/features/resources/services/resourceApi';
import { campusGuideApi } from '@/features/campus-guide/services/campusGuideApi';
import { subscriptionApi } from '@/features/subscriptions/services/subscriptionApi';

const renderDashboard = (route = '/dashboard?tab=notifications') => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={[route]}>
            <DashboardPage />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

describe('Phase 9 — Consolidated Dashboard & Notifications UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('opens Notifications tab from ?tab=notifications and supports mark-all-read action', async () => {
    const mockUser = {
      id: 'u1',
      name: 'Unified Student',
      email: 'unified@jecrcu.edu.in',
      campus: 'JECRC University',
      role: 'student' as const,
      isEmailVerified: true,
    };
    localStorage.setItem('token', 'fake-jwt-token');
    localStorage.setItem('user', JSON.stringify(mockUser));

    vi.spyOn(authApi, 'getMe').mockResolvedValue({ success: true, message: 'ok', data: mockUser });
    vi.spyOn(listingsApi, 'getMyListings').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(listingsApi, 'getSavedListings').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(listingsApi, 'getMyExchanges').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(demandApi, 'getMyDemands').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(rentalApi, 'getMyRentals').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(mentorshipApi, 'getMyMentorProfile').mockResolvedValue({
      success: true,
      message: 'ok',
      data: { profile: null, availability: [] },
    });
    vi.spyOn(mentorshipApi, 'getMySessions').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(resourceApi, 'getSavedResources').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(resourceApi, 'getMyResources').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(campusGuideApi, 'getSavedGuides').mockResolvedValue({ success: true, message: 'ok', data: [] });
    vi.spyOn(subscriptionApi, 'getMyMembership').mockResolvedValue({
      success: true,
      message: 'ok',
      data: {
        hasActivePlus: false,
        activeMembership: null,
        creditsRemaining: 0,
        ledger: [],
        isPilotNoPayment: true,
      },
    });

    vi.spyOn(notificationApi, 'getNotifications').mockResolvedValue({
      success: true,
      message: 'ok',
      data: {
        unreadCount: 1,
        items: [
          {
            _id: 'n1',
            recipient: 'u1',
            campus: 'JECRC University',
            type: 'rental',
            title: 'Rental Request Accepted',
            message: 'Owner accepted your textbook rental request.',
            link: '/dashboard?tab=rentals',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
        ],
        pagination: { page: 1, limit: 25, total: 1, totalPages: 1, hasNext: false, hasPrev: false },
      },
    });

    const markAllSpy = vi
      .spyOn(notificationApi, 'markAllRead')
      .mockResolvedValueOnce({ success: true, message: 'ok', data: { modifiedCount: 1 } });

    renderDashboard('/dashboard?tab=notifications');

    await waitFor(() => {
      expect(screen.getByText('Campus Activity Notifications')).toBeInTheDocument();
    });
    expect(screen.getByText('Rental Request Accepted')).toBeInTheDocument();
    expect(screen.getByText('1 unread')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mark All Read/i }));
    await waitFor(() => {
      expect(markAllSpy).toHaveBeenCalledTimes(1);
    });
  });
});

