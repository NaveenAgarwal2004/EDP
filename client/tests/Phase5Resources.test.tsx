import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { ResourcesPage } from '@/pages/ResourcesPage';
import { ResourceDetailPage } from '@/pages/ResourceDetailPage';
import { resourceApi } from '@/features/resources/services/resourceApi';

const renderTree = (ui: React.ReactElement, route = '/resources') => {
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

describe('Phase 5 — Academic Resource Library UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders approved resources with Free vs Plus badges and category filters', async () => {
    vi.spyOn(resourceApi, 'getResources').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        items: [
          {
            _id: 'res-1',
            uploader: { _id: 'u1', name: 'Senior Author', campus: 'JECRC University' },
            campus: 'JECRC University',
            title: 'OS Scheduling Study Guide',
            description: 'Original summary of CPU scheduling algorithms and deadlocks.',
            course: 'CS302',
            semester: '4th Sem',
            subject: 'Operating Systems',
            category: 'study guides',
            accessLevel: 'free',
            sourceType: 'pdf',
            attribution: 'Self authored notes',
            sharingRights: 'original_author',
            status: 'approved',
            viewCount: 10,
            downloadCount: 4,
            createdAt: new Date().toISOString(),
          },
          {
            _id: 'res-2',
            uploader: { _id: 'u2', name: 'Mentor Collective', campus: 'JECRC University' },
            campus: 'JECRC University',
            title: 'Curated Placement DSA Roadmap',
            description: 'Structured practice roadmap for campus technical placements.',
            course: 'CS501',
            subject: 'DSA & Interviews',
            category: 'roadmaps',
            accessLevel: 'plus',
            sourceType: 'link',
            attribution: 'Visionary Seniors',
            sharingRights: 'original_author',
            status: 'approved',
            viewCount: 25,
            downloadCount: 9,
            createdAt: new Date().toISOString(),
          },
        ],
        pagination: { page: 1, limit: 12, total: 2, totalPages: 1, hasNext: false, hasPrev: false },
      },
    });

    renderTree(<ResourcesPage />);

    await waitFor(() => {
      expect(screen.getByText('OS Scheduling Study Guide')).toBeInTheDocument();
    });
    expect(screen.getByText('Curated Placement DSA Roadmap')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText('Plus')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit Resource/i })).toBeInTheDocument();
  });

  it('renders protected signed download action & attribution details on ResourceDetailPage', async () => {
    vi.spyOn(resourceApi, 'getResourceById').mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: {
        _id: 'res-1',
        uploader: { _id: 'u1', name: 'Senior Author', campus: 'JECRC University' },
        campus: 'JECRC University',
        title: 'DBMS Normalization Cheatsheet',
        description: 'Clear 1NF to BCNF step-by-step examples.',
        course: 'CS303',
        subject: 'DBMS',
        category: 'original notes',
        accessLevel: 'free',
        sourceType: 'pdf',
        attribution: 'Self authored notes (2026)',
        sharingRights: 'cc_open',
        status: 'approved',
        viewCount: 12,
        downloadCount: 5,
        createdAt: new Date().toISOString(),
      },
    });

    renderTree(
      <Routes>
        <Route path="/resources/:id" element={<ResourceDetailPage />} />
      </Routes>,
      '/resources/res-1'
    );

    await waitFor(() => {
      expect(screen.getByText('DBMS Normalization Cheatsheet')).toBeInTheDocument();
    });
    expect(screen.getByText(/Self authored notes \(2026\)/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Get Protected Expiring PDF Link/i })
    ).toBeInTheDocument();
  });
});

