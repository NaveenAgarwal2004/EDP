import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { NotFoundPage } from '@/pages/NotFoundPage';

const renderWithProviders = (ui: React.ReactElement, route = '/') => {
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

describe('Phase 11 — Accessibility Landmarks, Keyboard Nav & 404 QA Gate', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('exposes skip-to-content link, semantic landmarks, and 44x44 accessible mobile nav controls', () => {
    renderWithProviders(
      <PageWrapper>
        <h1>Accessible Content Heading</h1>
      </PageWrapper>
    );

    const skipLink = screen.getByRole('link', { name: /Skip to main content/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');

    expect(screen.getByRole('banner')).toBeInTheDocument();
    const mainLandmark = screen.getByRole('main');
    expect(mainLandmark).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    const menuButton = screen.getByRole('button', { name: /Toggle navigation menu/i });
    expect(menuButton.className).toContain('min-w-[44px]');
    expect(menuButton.className).toContain('min-h-[44px]');
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();
  });

  it('renders an honest 404 NotFoundPage recovery view for unknown routes', () => {
    renderWithProviders(<NotFoundPage />, '/non-existent-route');
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Lost in the Library Stacks/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Return Home/i })).toHaveAttribute('href', '/');
  });
});

