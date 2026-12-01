import type { Listing, RentalRatePeriod } from './listing.types';

export type RentalStatus =
  | 'requested'
  | 'accepted'
  | 'terms_agreed'
  | 'handover_confirmed'
  | 'active'
  | 'returned'
  | 'completed'
  | 'rejected'
  | 'cancelled'
  | 'overdue'
  | 'disputed';

export type RentalAction =
  | 'accept'
  | 'reject'
  | 'cancel'
  | 'agree_terms'
  | 'confirm_handover'
  | 'mark_overdue'
  | 'confirm_return'
  | 'dispute';

export interface RentalUserSummary {
  id?: string;
  _id: string;
  name: string;
  campus: string;
  email?: string;
}

export interface RentalTransaction {
  _id: string;
  id?: string;
  listing: Pick<
    Listing,
    'title' | 'author' | 'courseCode' | 'price' | 'type' | 'rentalRatePeriod' | 'images' | 'location'
  > & { _id?: string; id?: string };
  campus: string;
  owner: RentalUserSummary;
  borrower: RentalUserSummary;
  startDate: string;
  endDate: string;
  rentalAmount: number;
  rentalRatePeriod: RentalRatePeriod;
  status: RentalStatus;
  proposedTerms: string;
  agreedTerms: string;
  termsAgreedByOwner: boolean;
  termsAgreedByBorrower: boolean;
  handoverConfirmedByOwner: boolean;
  handoverConfirmedByBorrower: boolean;
  handoverConditionNotes?: string;
  handoverPhotos?: string[];
  returnInitiatedByBorrower: boolean;
  returnConfirmedByOwner: boolean;
  returnConditionNotes?: string;
  returnPhotos?: string[];
  damageReport?: {
    description?: string;
    estimatedCost?: number;
    reportedAt?: string;
  };
  disputeResolution?: {
    outcome?: string;
    notes?: string;
    resolvedAt?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ExchangeConfirmation {
  _id: string;
  listing: {
    _id: string;
    title: string;
    author: string;
    type: 'sell' | 'rent' | 'donate';
    price: number;
    referenceMrp?: number;
    referenceSource?: string;
    status: string;
  };
  campus: string;
  transactionType: 'sell' | 'rent' | 'donate';
  seller: RentalUserSummary;
  buyer: RentalUserSummary;
  agreedPrice: number;
  referenceMrp?: number;
  verifiedSavings: number;
  confirmedBySeller: boolean;
  confirmedByBuyer: boolean;
  status: 'pending_buyer' | 'pending_seller' | 'confirmed' | 'cancelled';
  confirmedAt?: string | null;
  createdAt: string;
}

export interface SavedListingItem {
  savedId: string;
  savedAt: string;
  listing: Listing;
}

export interface DemandMatchItem {
  listing: Listing;
  matchScore: number;
  matchReasons: string[];
}

