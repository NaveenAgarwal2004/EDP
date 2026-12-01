import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { CampusGuidePage } from '@/pages/CampusGuidePage';
import { CampusGuideDetailPage } from '@/pages/CampusGuideDetailPage';
import { campusGuideApi } from '@/features/campus-guide/services/campusGuideApi';

const renderTree = (ui: React.ReactElement, route = '/campus-guide') => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

describe('Phase 6 — Campus Guide UI & Advice vs Policy Distinction', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('clearly distinguishes Official University Policy vs Student Advice on CampusGuidePage', async () => {
    vi.spyOn(campusGuideApi, 'getGuides').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        items: [
          {
            _id: 'guide-1',
            author: { _id: 'a1', name: 'Campus Admin', campus: 'JECRC University', role: 'admin' },
            campus: 'JECRC University',
            title: 'Official Attendance Policy (75%)',
            summary: 'University ordinance attendance rule for semester exams.',
            body: 'Official university requirement...',
            category: 'academic expectations',
            guidanceType: 'official_policy',
            policySourceUrl: 'https://jecrcuniversity.edu.in/ordinance',
            status: 'approved',
            helpfulCount: 14,
            notHelpfulCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            _id: 'guide-2',
            author: { _id: 's1', name: 'Final Year Senior', campus: 'JECRC University', role: 'student' },
            campus: 'JECRC University',
            title: 'Best Lab Prep Strategy for 3rd Sem',
            summary: 'Senior tips on organizing practical files early.',
            body: 'Start lab writeups weekly...',
            category: 'semester preparation',
            guidanceType: 'student_advice',
            status: 'approved',
            helpfulCount: 7,
            notHelpfulCount: 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        pagination: { page: 1, limit: 12, total: 2, totalPages: 1, hasNext: false, hasPrev: false },
      },
    });

    renderTree(<CampusGuidePage />);

    await waitFor(() => {
      expect(screen.getByText('Official Attendance Policy (75%)')).toBeInTheDocument();
    });
    expect(screen.getByText('Best Lab Prep Strategy for 3rd Sem')).toBeInTheDocument();
    expect(screen.getAllByText('Official University Policy').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Student Advice').length).toBeGreaterThanOrEqual(2);
  });

  it('shows peer Student Advice disclaimer notice on detail page', async () => {
    vi.spyOn(campusGuideApi, 'getGuideById').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        _id: 'guide-2',
        author: { _id: 's1', name: 'Final Year Senior', campus: 'JECRC University', role: 'student' },
        campus: 'JECRC University',
        title: 'Best Quiet Reading Spots',
        summary: 'Senior tips on quiet spots.',
        body: 'Use the 2nd floor east wing before mid-sems.',
        category: 'campus facilities',
        guidanceType: 'student_advice',
        status: 'approved',
        helpfulCount: 3,
        notHelpfulCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    });

    renderTree(
      <Routes>
        <Route path="/campus-guide/:id" element={<CampusGuideDetailPage />} />
      </Routes>,
      '/campus-guide/guide-2'
    );

    await waitFor(() => {
      expect(screen.getByText('Best Quiet Reading Spots')).toBeInTheDocument();
    });
    expect(screen.getByText(/Student Advice Notice:/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Suggest Factual Correction/i })).toBeInTheDocument();
  });
});

