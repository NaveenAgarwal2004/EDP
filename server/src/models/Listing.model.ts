import mongoose, { Document, Schema, Model } from 'mongoose';

export type BookCondition = 'New' | 'Good' | 'Acceptable';
export type ListingType = 'sell' | 'rent' | 'donate';
export type ListingStatus = 'active' | 'booked' | 'sold' | 'expired';
export type RentalRatePeriod = 'semester' | 'month' | 'week';
export type ListingAvailabilityStatus = 'available' | 'rented' | 'unavailable';

export interface IListingBookedRange {
  rentalId: mongoose.Types.ObjectId;
  startDate: Date;
  endDate: Date;
}

export interface IListing extends Document {
  _id: mongoose.Types.ObjectId;
  lister: mongoose.Types.ObjectId;
  campus: string;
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
  availabilityStatus: ListingAvailabilityStatus;
  bookedRanges: IListingBookedRange[];
  location: string;
  images: string[];
  status: ListingStatus;
  viewCount: number;
  contactCount: number;
  expiresAt: Date;
  expiryReminderSentAt?: Date | null;
  isDeleted: boolean;
  deletedAt?: Date;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ListingSchema = new Schema<IListing>(
  {
    lister: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Lister is required'],
      index: true,
    },
    campus: {
      type: String,
      required: [true, 'Campus is required'],
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    author: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      maxlength: [100, 'Author cannot exceed 100 characters'],
    },
    isbn: {
      type: String,
      trim: true,
      default: '',
    },
    edition: {
      type: String,
      trim: true,
      default: '',
    },
    courseCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    semester: {
      type: String,
      trim: true,
      default: '',
    },
    condition: {
      type: String,
      enum: ['New', 'Good', 'Acceptable'],
      required: [true, 'Book condition is required'],
    },
    type: {
      type: String,
      enum: ['sell', 'rent', 'donate'],
      required: [true, 'Listing type (sell/rent/donate) is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    referenceMrp: {
      type: Number,
      min: [0, 'Reference MRP cannot be negative'],
    },
    referenceSource: {
      type: String,
      trim: true,
      maxlength: [80, 'Reference source cannot exceed 80 characters'],
      default: '',
    },
    rentalRatePeriod: {
      type: String,
      enum: ['semester', 'month', 'week'],
      default: 'semester',
    },
    availabilityStatus: {
      type: String,
      enum: ['available', 'rented', 'unavailable'],
      default: 'available',
    },
    bookedRanges: {
      type: [
        {
          _id: false,
          rentalId: { type: Schema.Types.ObjectId, ref: 'RentalTransaction', required: true },
          startDate: { type: Date, required: true },
          endDate: { type: Date, required: true },
        },
      ],
      default: [],
    },
    location: {
      type: String,
      required: [true, 'Campus location is required'],
      trim: true,
    },
    images: {
      type: [String],
      default: [],
      validate: [
        (val: string[]) => val.length <= 3,
        'Cannot upload more than 3 images per listing',
      ],
    },
    status: {
      type: String,
      enum: ['active', 'booked', 'sold', 'expired'],
      default: 'active',
      index: true,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    contactCount: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      index: true,
    },
    expiryReminderSentAt: {
      type: Date,
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

ListingSchema.index({ campus: 1, status: 1, isDeleted: 1 });
ListingSchema.index({ campus: 1, courseCode: 1, isDeleted: 1 });
ListingSchema.index({
  title: 'text',
  author: 'text',
  isbn: 'text',
  courseCode: 'text',
});

const Listing: Model<IListing> =
  mongoose.models.Listing || mongoose.model<IListing>('Listing', ListingSchema);

export default Listing;
