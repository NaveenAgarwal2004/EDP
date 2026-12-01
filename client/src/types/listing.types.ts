export type BookCondition = 'New' | 'Good' | 'Acceptable';
export type ListingType = 'sell' | 'rent' | 'donate';
export type ListingStatus = 'active' | 'booked' | 'sold' | 'expired';
export type RentalRatePeriod = 'semester' | 'month' | 'week';
export type ListingAvailabilityStatus = 'available' | 'rented' | 'unavailable';

export interface ListingLister {
  id: string;
  _id?: string;
  name: string;
  email?: string;
  phone?: string;
  campus: string;
}

export interface Listing {
  id: string;
  _id?: string;
  title: string;
  author: string;
  isbn?: string;
  edition?: string;
  courseCode?: string;
  semester?: string;
  condition: BookCondition;
  type: ListingType;
  price: number;
  referenceMrp?: number;
  referenceSource?: string;
  rentalRatePeriod?: RentalRatePeriod;
  availabilityStatus?: ListingAvailabilityStatus;
  location: string;
  images: string[];
  status: ListingStatus;
  viewCount: number;
  contactCount: number;
  expiresAt: string;
  isDeleted: boolean;
  isFeatured?: boolean;
  createdAt: string;
  updatedAt: string;
  lister: ListingLister;
  campus: string;
}
