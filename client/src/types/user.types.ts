export type UserRole = 'student' | 'admin';
export type MentorshipPreference = 'none' | 'seeking' | 'offering' | 'both';
export type ProfileVisibility = 'campus' | 'connections' | 'private';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  campus: string;
  section?: string;
  role: UserRole;
  isEmailVerified: boolean;
  isActive: boolean;
  school?: string;
  course?: string;
  semester?: string;
  batch?: string;
  specialization?: string;
  skills?: string[];
  interests?: string[];
  bio?: string;
  avatarUrl?: string;
  mentorshipPreference?: MentorshipPreference;
  isMentorApproved?: boolean;
  profileVisibility?: ProfileVisibility;
  showPhone?: boolean;
  showEmail?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
