import mongoose, { Document, Schema, Model } from 'mongoose';

export type UserRole = 'student' | 'admin';
export type MentorshipPreference = 'none' | 'seeking' | 'offering' | 'both';
export type ProfileVisibility = 'campus' | 'connections' | 'private';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  campus: string;
  section?: string;
  role: UserRole;
  isEmailVerified: boolean;
  emailVerifyOtp?: string;
  emailVerifyOtpExpiry?: Date;
  passwordResetToken?: string;
  passwordResetExpiry?: Date;
  passwordChangedAt?: Date;
  tokenVersion: number;
  referredBy?: mongoose.Types.ObjectId;
  isActive: boolean;
  isDeleted: boolean;
  deletedAt?: Date | null;
  // V2 backward-compatible optional profile & privacy fields
  school?: string;
  course?: string;
  semester?: string;
  batch?: string;
  specialization?: string;
  skills: string[];
  interests: string[];
  bio?: string;
  avatarUrl?: string;
  mentorshipPreference: MentorshipPreference;
  isMentorApproved: boolean;
  profileVisibility: ProfileVisibility;
  showPhone: boolean;
  showEmail: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    campus: {
      type: String,
      required: [true, 'Campus is required'],
      trim: true,
    },
    section: {
      type: String,
      default: '',
      trim: true,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerifyOtp: {
      type: String,
      select: false,
    },
    emailVerifyOtpExpiry: {
      type: Date,
      select: false,
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpiry: {
      type: Date,
      select: false,
    },
    passwordChangedAt: {
      type: Date,
      select: false,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },
    referredBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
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
    // V2 optional profile fields (backward-compatible defaults)
    school: {
      type: String,
      trim: true,
      maxlength: [120, 'School cannot exceed 120 characters'],
      default: '',
    },
    course: {
      type: String,
      trim: true,
      maxlength: [120, 'Course cannot exceed 120 characters'],
      default: '',
    },
    semester: {
      type: String,
      trim: true,
      maxlength: [40, 'Semester cannot exceed 40 characters'],
      default: '',
    },
    batch: {
      type: String,
      trim: true,
      maxlength: [40, 'Batch cannot exceed 40 characters'],
      default: '',
    },
    specialization: {
      type: String,
      trim: true,
      maxlength: [120, 'Specialization cannot exceed 120 characters'],
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: '',
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '',
    },
    mentorshipPreference: {
      type: String,
      enum: ['none', 'seeking', 'offering', 'both'],
      default: 'none',
    },
    isMentorApproved: {
      type: Boolean,
      default: false,
    },
    profileVisibility: {
      type: String,
      enum: ['campus', 'connections', 'private'],
      default: 'campus',
    },
    showPhone: {
      type: Boolean,
      default: true,
    },
    showEmail: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ campus: 1, isDeleted: 1 });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
