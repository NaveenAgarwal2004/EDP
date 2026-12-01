import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { CreateListingForm } from '@/features/listings/components/CreateListingForm';
import { ListingCard } from '@/features/listings/components/ListingCard';
import { RentalTransactionCard } from '@/features/rentals/components/RentalTransactionCard';
import type { Listing } from '@/types/listing.types';
import type { RentalTransaction } from '@/types/rental.types';

const renderTree = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

describe('Phase 3 — Marketplace V2 UI (Donations, Verified MRP, Bookmarks & Rentals)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('supports Donate Free type selection and locks price to 0 in CreateListingForm', () => {
    renderTree(<CreateListingForm />);

    const donateBtn = screen.getByRole('button', { name: /Donate Free/i });
    fireEvent.click(donateBtn);

    const priceInput = screen.getByLabelText(/Donation Price \(Free\)/i) as HTMLInputElement;
    expect(priceInput).toBeDisabled();
    expect(priceInput.value).toBe('0');
    expect(screen.getByLabelText(/Verified Reference MRP/i)).toBeInTheDocument();
  });

  it('displays Free Donation badge, verified reference savings, and bookmark button on ListingCard', () => {
    const mockListing: Listing = {
      id: 'listing-1',
      title: 'Compiler Design',
      author: 'Aho Ullman',
      courseCode: 'CS501',
      condition: 'Good',
      type: 'donate',
      price: 0,
      referenceMrp: 750,
      referenceSource: 'Printed Cover MRP',
      location: 'Central Library',
      images: [],
      status: 'active',
      viewCount: 5,
      contactCount: 0,
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      campus: 'JECRC University',
      lister: { id: 'seller-1', name: 'Senior Student', campus: 'JECRC University' },
    };

    renderTree(<ListingCard listing={mockListing} />);

    expect(screen.getByText('Free Donation')).toBeInTheDocument();
    expect(screen.getByText('Free (₹0)')).toBeInTheDocument();
    expect(screen.getByText('Save 100% vs Printed Cover MRP')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Save book to bookmarks/i })).toBeInTheDocument();
  });

  it('shows owner-specific rental approval actions only to the owner on RentalTransactionCard', () => {
    const rental: RentalTransaction = {
      _id: 'rental-1',
      listing: {
        title: 'Algorithm Design',
        author: 'Kleinberg',
        price: 150,
        type: 'rent',
        rentalRatePeriod: 'semester',
        images: [],
        location: 'Academic Block C',
      },
      campus: 'JECRC University',
      owner: { _id: 'owner-1', name: 'Owner User', campus: 'JECRC University' },
      borrower: { _id: 'borrower-1', name: 'Borrower User', campus: 'JECRC University' },
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000 * 30).toISOString(),
      rentalAmount: 150,
      rentalRatePeriod: 'semester',
      status: 'requested',
      proposedTerms: 'Meet near library',
      agreedTerms: '',
      termsAgreedByOwner: false,
      termsAgreedByBorrower: false,
      handoverConfirmedByOwner: false,
      handoverConfirmedByBorrower: false,
      returnInitiatedByBorrower: false,
      returnConfirmedByOwner: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    renderTree(<RentalTransactionCard rental={rental} currentUserId="owner-1" />);
    expect(screen.getByRole('button', { name: /Accept Request/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Decline/i })).toBeInTheDocument();
  });
});

