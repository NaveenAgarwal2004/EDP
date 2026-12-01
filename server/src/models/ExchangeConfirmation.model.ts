import mongoose, { Document, Schema, Model } from 'mongoose';

export type ExchangeConfirmationStatus =
  | 'pending_buyer'
  | 'pending_seller'
  | 'confirmed'
  | 'cancelled';

export interface IExchangeConfirmation extends Document {
  _id: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  campus: string;
  transactionType: 'sell' | 'rent' | 'donate';
  rentalTransaction?: mongoose.Types.ObjectId;
  seller: mongoose.Types.ObjectId;
  buyer: mongoose.Types.ObjectId;
  agreedPrice: number;
  referenceMrp?: number;
  verifiedSavings: number;
  confirmedBySeller: boolean;
  confirmedByBuyer: boolean;
  status: ExchangeConfirmationStatus;
  confirmedAt?: Date | null;
  statsRecorded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ExchangeConfirmationSchema = new Schema<IExchangeConfirmation>(
  {
    listing: {
      type: Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
      index: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    transactionType: {
      type: String,
      enum: ['sell', 'rent', 'donate'],
      required: true,
    },
    rentalTransaction: {
      type: Schema.Types.ObjectId,
      ref: 'RentalTransaction',
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    buyer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    agreedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    referenceMrp: {
      type: Number,
      min: 0,
    },
    verifiedSavings: {
      type: Number,
      default: 0,
      min: 0,
    },
    confirmedBySeller: {
      type: Boolean,
      default: false,
    },
    confirmedByBuyer: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['pending_buyer', 'pending_seller', 'confirmed', 'cancelled'],
      default: 'pending_buyer',
      index: true,
    },
    confirmedAt: {
      type: Date,
      default: null,
    },
    statsRecorded: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

ExchangeConfirmationSchema.index({ seller: 1, createdAt: -1 });
ExchangeConfirmationSchema.index({ buyer: 1, createdAt: -1 });
ExchangeConfirmationSchema.index({ listing: 1, status: 1 });

const ExchangeConfirmation: Model<IExchangeConfirmation> =
  mongoose.models.ExchangeConfirmation ||
  mongoose.model<IExchangeConfirmation>('ExchangeConfirmation', ExchangeConfirmationSchema);

export default ExchangeConfirmation;

