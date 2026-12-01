import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ISavedListing extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  campus: string;
  createdAt: Date;
  updatedAt: Date;
}

const SavedListingSchema = new Schema<ISavedListing>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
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
    },
  },
  {
    timestamps: true,
  }
);

SavedListingSchema.index({ user: 1, listing: 1 }, { unique: true });
SavedListingSchema.index({ user: 1, createdAt: -1 });

const SavedListing: Model<ISavedListing> =
  mongoose.models.SavedListing || mongoose.model<ISavedListing>('SavedListing', SavedListingSchema);

export default SavedListing;

