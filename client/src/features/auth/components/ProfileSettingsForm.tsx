import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  profileFormSchema,
  privacyFormSchema,
  deleteAccountFormSchema,
  type ProfileFormData,
  type PrivacyFormData,
  type DeleteAccountFormData,
} from '../schemas/authSchemas';
import { authApi } from '../services/authApi';
import { useAuth } from '../hooks/AuthContext';
import { Input, Select, Textarea, Button, Modal } from '@/components/ui';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { CheckCircle2, ShieldAlert, Trash2, User as UserIcon, Lock } from 'lucide-react';

const parseCommaList = (raw?: string): string[] =>
  (raw || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const ProfileSettingsForm: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [privacyNotice, setPrivacyNotice] = useState<string | null>(null);
  const [privacyError, setPrivacyError] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      section: user?.section || '',
      school: user?.school || '',
      course: user?.course || '',
      semester: user?.semester || '',
      batch: user?.batch || '',
      specialization: user?.specialization || '',
      skillsText: (user?.skills || []).join(', '),
      interestsText: (user?.interests || []).join(', '),
      bio: user?.bio || '',
      avatarUrl: user?.avatarUrl || '',
      mentorshipPreference: user?.mentorshipPreference || 'none',
    },
  });

  const privacyForm = useForm<PrivacyFormData>({
    resolver: zodResolver(privacyFormSchema),
    defaultValues: {
      profileVisibility: user?.profileVisibility || 'campus',
      showPhone: user?.showPhone ?? true,
      showEmail: user?.showEmail ?? true,
    },
  });

  const deleteForm = useForm<DeleteAccountFormData>({
    resolver: zodResolver(deleteAccountFormSchema),
  });

  const handleProfileSubmit = async (data: ProfileFormData) => {
    setProfileNotice(null);
    setProfileError(null);
    try {
      const res = await authApi.updateProfile({
        name: data.name,
        phone: data.phone || '',
        section: data.section || '',
        school: data.school || '',
        course: data.course || '',
        semester: data.semester || '',
        batch: data.batch || '',
        specialization: data.specialization || '',
        skills: parseCommaList(data.skillsText),
        interests: parseCommaList(data.interestsText),
        bio: data.bio || '',
        avatarUrl: data.avatarUrl || '',
        mentorshipPreference: data.mentorshipPreference,
      });
      if (res.success && res.data) {
        updateUser(res.data);
        setProfileNotice('Academic profile updated.');
      }
    } catch (err: unknown) {
      setProfileError(
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : 'Could not save profile changes.'
      );
    }
  };

  const handlePrivacySubmit = async (data: PrivacyFormData) => {
    setPrivacyNotice(null);
    setPrivacyError(null);
    try {
      const res = await authApi.updatePrivacy(data);
      if (res.success && res.data) {
        updateUser(res.data);
        setPrivacyNotice('Privacy settings saved.');
      }
    } catch (err: unknown) {
      setPrivacyError(
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : 'Could not update privacy preferences.'
      );
    }
  };

  const handleDeleteAccount = async (data: DeleteAccountFormData) => {
    setDeleteError(null);
    try {
      await authApi.deleteAccount(data.password);
      setIsDeleteModalOpen(false);
      logout();
      navigate('/', { replace: true });
    } catch (err: unknown) {
      setDeleteError(
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : 'Account deletion failed. Verify your password and try again.'
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Academic Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <UserIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Academic & Student Profile</h3>
            <p className="text-xs text-slate-500">
              Optional campus context to improve textbook matching and future mentorship discovery.
            </p>
          </div>
        </div>

        {profileError && <ErrorMessage compact message={profileError} />}
        {profileNotice && (
          <div className="flex items-center gap-2 p-3 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{profileNotice}</span>
          </div>
        )}

        <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              error={profileForm.formState.errors.name?.message}
              {...profileForm.register('name')}
            />
            <Input
              label="WhatsApp Phone"
              placeholder="9876543210"
              error={profileForm.formState.errors.phone?.message}
              {...profileForm.register('phone')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="School / Department"
              placeholder="e.g. School of Computer Applications"
              error={profileForm.formState.errors.school?.message}
              {...profileForm.register('school')}
            />
            <Input
              label="Course / Degree"
              placeholder="e.g. MCA / B.Tech CSE"
              error={profileForm.formState.errors.course?.message}
              {...profileForm.register('course')}
            />
            <Input
              label="Section"
              placeholder="e.g. E1"
              error={profileForm.formState.errors.section?.message}
              {...profileForm.register('section')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Semester"
              placeholder="e.g. 2nd Semester"
              error={profileForm.formState.errors.semester?.message}
              {...profileForm.register('semester')}
            />
            <Input
              label="Batch / Graduation Year"
              placeholder="e.g. 2025-2027"
              error={profileForm.formState.errors.batch?.message}
              {...profileForm.register('batch')}
            />
            <Input
              label="Specialization"
              placeholder="e.g. Full-Stack / AI"
              error={profileForm.formState.errors.specialization?.message}
              {...profileForm.register('specialization')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Skills (comma-separated)"
              placeholder="e.g. React, Python, DBMS"
              error={profileForm.formState.errors.skillsText?.message}
              {...profileForm.register('skillsText')}
            />
            <Input
              label="Academic Interests (comma-separated)"
              placeholder="e.g. Competitive Coding, System Design"
              error={profileForm.formState.errors.interestsText?.message}
              {...profileForm.register('interestsText')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Mentorship Preference"
              options={[
                { value: 'none', label: 'Not participating right now' },
                { value: 'seeking', label: 'Seeking senior guidance' },
                { value: 'offering', label: 'Interested in mentoring juniors' },
                { value: 'both', label: 'Both seeking and offering' },
              ]}
              error={profileForm.formState.errors.mentorshipPreference?.message}
              {...profileForm.register('mentorshipPreference')}
            />
            <Input
              label="Avatar URL (HTTPS, optional)"
              placeholder="https://..."
              error={profileForm.formState.errors.avatarUrl?.message}
              {...profileForm.register('avatarUrl')}
            />
          </div>

          <Textarea
            label="Short Bio (Optional)"
            rows={3}
            placeholder="Share your subjects, projects, or textbook exchange preferences..."
            error={profileForm.formState.errors.bio?.message}
            {...profileForm.register('bio')}
          />

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              isLoading={profileForm.formState.isSubmitting}
            >
              Save Profile
            </Button>
          </div>
        </form>
      </div>

      {/* Privacy Controls Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Privacy & Contact Controls</h3>
            <p className="text-xs text-slate-500">
              Control who can view your campus profile and contact details.
            </p>
          </div>
        </div>

        {privacyError && <ErrorMessage compact message={privacyError} />}
        {privacyNotice && (
          <div className="flex items-center gap-2 p-3 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{privacyNotice}</span>
          </div>
        )}

        <form onSubmit={privacyForm.handleSubmit(handlePrivacySubmit)} className="space-y-4">
          <Select
            label="Profile Visibility"
            options={[
              { value: 'campus', label: 'Campus-wide (Verified students on my campus)' },
              { value: 'connections', label: 'Active inquiries & connections only' },
              { value: 'private', label: 'Private (Hide optional academic bio)' },
            ]}
            error={privacyForm.formState.errors.profileVisibility?.message}
            {...privacyForm.register('profileVisibility')}
          />

          <div className="space-y-2.5">
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                {...privacyForm.register('showPhone')}
              />
              <span>Show my phone / WhatsApp number to verified campus peers on my listings</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                {...privacyForm.register('showEmail')}
              />
              <span>Show my campus email to verified peers contacting me about a listing</span>
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="secondary"
              isLoading={privacyForm.formState.isSubmitting}
            >
              Update Privacy Settings
            </Button>
          </div>
        </form>
      </div>

      {/* Account Deletion Card */}
      <div className="bg-red-50/50 border border-red-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1 flex-1">
            <h3 className="text-sm font-bold text-red-900">Delete Account</h3>
            <p className="text-xs text-red-700 leading-relaxed">
              Deleting your account immediately revokes active sessions, removes your active listings
              and open requests, and anonymizes your personal identifiers (name, email, phone, bio).
              Anonymized transaction and moderation audit references are retained for platform safety.
            </p>
          </div>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => setIsDeleteModalOpen(true)}
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          >
            Delete Account
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Account Deletion"
        maxWidth="md"
      >
        <form onSubmit={deleteForm.handleSubmit(handleDeleteAccount)} className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            This action permanently closes your account and anonymizes your personal profile data.
            Enter your password to proceed.
          </p>

          {deleteError && <ErrorMessage compact message={deleteError} />}

          <Input
            label="Current Password"
            type="password"
            placeholder="Enter your password"
            error={deleteForm.formState.errors.password?.message}
            {...deleteForm.register('password')}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              isLoading={deleteForm.formState.isSubmitting}
            >
              Permanently Delete Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

