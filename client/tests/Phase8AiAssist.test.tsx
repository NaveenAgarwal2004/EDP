import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { CreateListingForm } from '@/features/listings/components/CreateListingForm';
import { aiApi } from '@/features/ai/services/aiApi';

const renderForm = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter>
            <CreateListingForm />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

describe('Phase 8 — Selective AI Helper & User Confirmation Gate', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('requires explicit user confirmation before applying AI/fallback suggestions to CreateListingForm', async () => {
    vi.spyOn(aiApi, 'assistListing').mockResolvedValueOnce({
      success: true,
      message: 'Review suggestion',
      data: {
        title: 'Cormen DSA 3rd Ed',
        author: 'Thomas H. Cormen',
        courseCode: 'CS301',
        edition: '3rd Edition',
        isbn: '9780262033848',
        suggestedDescription: 'Algorithms textbook for CS301',
        suggestedPriceInr: 400,
        confidenceNote: 'Generated locally using deterministic campus heuristics.',
        source: 'deterministic_fallback',
        cached: false,
        redactedPiiCount: 0,
        requiresUserConfirmation: true,
      },
    });

    renderForm();

    const hintBox = screen.getByPlaceholderText(/Paste rough title or cover text/i);
    fireEvent.change(hintBox, { target: { value: 'cormen dsa 3rd ed' } });
    fireEvent.click(screen.getByRole('button', { name: /Suggest Book Details/i }));

    await waitFor(() => {
      expect(screen.getByText('Offline Smart Helper')).toBeInTheDocument();
    });

    const titleInput = screen.getByPlaceholderText(/Introduction to Algorithms \(CLRS\)/i) as HTMLInputElement;
    const authorInput = screen.getByPlaceholderText(/Thomas H\. Cormen/i) as HTMLInputElement;
    const courseInput = screen.getByPlaceholderText(/CS301, EC204/i) as HTMLInputElement;

    // Form fields MUST remain untouched until user clicks Apply Draft
    expect(titleInput.value).toBe('');
    expect(authorInput.value).toBe('');
    expect(courseInput.value).toBe('');

    fireEvent.click(screen.getByRole('button', { name: /Apply Draft/i }));

    expect(titleInput.value).toBe('Cormen DSA 3rd Ed');
    expect(authorInput.value).toBe('Thomas H. Cormen');
    expect(courseInput.value).toBe('CS301');
  });
});

