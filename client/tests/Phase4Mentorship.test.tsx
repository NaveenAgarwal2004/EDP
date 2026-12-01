import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { MentorsPage } from '@/pages/MentorsPage';
import { SessionCard } from '@/features/mentorship/components/SessionCard';
import { mentorshipApi } from '@/features/mentorship/services/mentorshipApi';
import type { MentorshipSession } from '@/types/mentorship.types';

const renderTree = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

describe('Phase 4 — Senior-Junior Mentorship UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders MentorsPage directory with Free Pilot badges and category filters', async () => {
    vi.spyOn(mentorshipApi, 'getMentors').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        items: [
          {
            _id: 'mentor-1',
            user: {
              _id: 'user-1',
              name: 'Aarav Sharma',
              campus: 'JECRC University',
              course: 'B.Tech CSE',
              semester: '7th Sem',
            },
            campus: 'JECRC University',
            categories: ['academic guidance', 'technical skills'],
            expertise: ['DSA', 'System Design'],
            subjects: ['CS301'],
            bio: 'Helping juniors master core CS subjects and project workflows.',
            experienceSummary: '2 internships',
            sessionDurationMinutes: 30,
            status: 'approved',
            isPaused: false,
            isPilotFree: true,
            shareContactOnAccept: true,
            completedSessions: 4,
            averageRating: 4.8,
            reviewCount: 3,
            createdAt: new Date().toISOString(),
          },
        ],
        pagination: { page: 1, limit: 12, total: 1, totalPages: 1, hasNext: false, hasPrev: false },
      },
    });

    renderTree(<MentorsPage />);

    await waitFor(() => {
      expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    });
    expect(screen.getByText('Free Pilot')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /exam preparation/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /career and project guidance/i })).toBeInTheDocument();
  });

  it('shows Rate & Review Mentor only on completed unreviewed sessions for the mentee', () => {
    const completedSession: MentorshipSession = {
      _id: 'sess-1',
      mentorProfile: 'mentor-1',
      mentor: { _id: 'mentor-user-1', name: 'Senior Mentor', campus: 'JECRC University' },
      mentee: { _id: 'mentee-user-1', name: 'Junior Mentee', campus: 'JECRC University' },
      availability: 'slot-1',
      campus: 'JECRC University',
      scheduledStart: new Date().toISOString(),
      scheduledEnd: new Date(Date.now() + 1800000).toISOString(),
      category: 'exam preparation',
      topic: 'Mid-sem OS strategy',
      status: 'completed',
      isPilotFree: true,
      sessionFee: 0,
      confirmedCompletedByMentor: true,
      confirmedCompletedByMentee: true,
      isReviewed: false,
      createdAt: new Date().toISOString(),
    };

    renderTree(<SessionCard session={completedSession} currentUserId="mentee-user-1" />);
    expect(screen.getByRole('button', { name: /Rate & Review Mentor/i })).toBeInTheDocument();
  });
});

