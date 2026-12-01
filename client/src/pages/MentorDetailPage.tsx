import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Badge, Button, Input, Select, Textarea } from '@/components/ui';
import { useMentorDetail, useRequestSession } from '@/features/mentorship';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { MENTORSHIP_CATEGORIES, type MentorshipCategory } from '@/types/mentorship.types';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Star,
  AlertCircle,
} from 'lucide-react';

export const MentorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const detailQuery = useMentorDetail(id);
  const requestMutation = useRequestSession();

  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [category, setCategory] = useState<MentorshipCategory>('academic guidance');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [conductAccepted, setConductAccepted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  if (detailQuery.isLoading) {
    return (
      <PageWrapper>
        <div className="max-w-4xl mx-auto p-8 space-y-4 animate-pulse">
          <div className="h-40 bg-slate-200 rounded-2xl" />
          <div className="h-60 bg-slate-100 rounded-2xl" />
        </div>
      </PageWrapper>
    );
  }

  const payload = detailQuery.data?.data;
  if (detailQuery.isError || !payload?.mentor) {
    return (
      <PageWrapper>
        <div className="max-w-md mx-auto my-20 p-6">
          <ErrorMessage
            title="Mentor Profile Unavailable"
            message="This mentor profile could not be loaded or belongs to another campus."
            onRetry={() => detailQuery.refetch()}
          />
        </div>
      </PageWrapper>
    );
  }

  const { mentor, availability, reviews } = payload;
  const isOwnProfile = user && mentor.user && (user.id === mentor.user._id || user.id === mentor.user.id);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!selectedSlotId) {
      setFormError('Select an open time slot first.');
      return;
    }
    if (!conductAccepted) {
      setFormError('Accept the respectful conduct agreement to request a session.');
      return;
    }

    try {
      await requestMutation.mutateAsync({
        mentorProfileId: mentor._id,
        availabilityId: selectedSlotId,
        category,
        topic,
        notes,
        conductAccepted: true,
      });
      setFormSuccess('Session request submitted! Track approval in Dashboard → Mentorship.');
      setTopic('');
      setNotes('');
      setSelectedSlotId('');
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setFormError(err.response.data.message);
      } else {
        setFormError('Failed to request mentorship session.');
      }
    }
  };

  return (
    <PageWrapper>
      <MetaTags title={`${mentor.user?.name || 'Mentor'} — Campus Mentorship`} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <Link
          to="/mentors"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Campus Mentors
        </Link>

        {/* Mentor Summary Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl flex items-center justify-center shrink-0">
                {mentor.user?.name?.charAt(0).toUpperCase() || 'M'}
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900">
                  {mentor.user?.name || 'Senior Mentor'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  {mentor.campus}
                  {mentor.user?.course ? ` · ${mentor.user.course}` : ''}
                  {mentor.user?.semester ? ` · ${mentor.user.semester}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="success">Free Pilot Session (₹0)</Badge>
              <Badge variant="info">
                <Clock className="w-3.5 h-3.5 mr-1 inline" />
                {mentor.sessionDurationMinutes} min
              </Badge>
            </div>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">{mentor.bio}</p>

          {mentor.experienceSummary && (
            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <strong>Background:</strong> {mentor.experienceSummary}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {mentor.categories.map((cat) => (
              <span
                key={cat}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 capitalize"
              >
                {cat}
              </span>
            ))}
            {mentor.expertise.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 rounded-full text-xs bg-slate-100 text-slate-700"
              >
                {skill}
              </span>
            ))}
            {mentor.subjects.map((sub) => (
              <span
                key={sub}
                className="px-2.5 py-1 rounded-lg text-xs font-mono bg-amber-50 text-amber-800 border border-amber-200"
              >
                {sub}
              </span>
            ))}
          </div>
        </div>

        {/* Session Booking Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
            <h2 className="text-lg font-extrabold text-slate-900">
              Request a 1-on-1 Free Pilot Session
            </h2>

            {isOwnProfile ? (
              <p className="text-xs text-slate-500">
                This is your mentor profile. Manage your open slots and requests from your Dashboard.
              </p>
            ) : availability.length === 0 ? (
              <p className="text-xs text-slate-500">
                No open time slots available right now. Check back soon or explore other mentors.
              </p>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}
                {formSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Select Open Time Slot *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {availability.map((slot) => {
                      const active = selectedSlotId === slot._id;
                      return (
                        <button
                          key={slot._id}
                          type="button"
                          onClick={() => setSelectedSlotId(slot._id)}
                          className={`p-3 rounded-xl border text-left text-xs transition-all ${
                            active
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-1 ring-indigo-600'
                              : 'border-slate-200 hover:border-indigo-300 text-slate-700'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                            {new Date(slot.startTime).toLocaleDateString('en-IN', {
                              dateStyle: 'medium',
                            })}
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            {new Date(slot.startTime).toLocaleTimeString('en-IN', {
                              timeStyle: 'short',
                            })}{' '}
                            –{' '}
                            {new Date(slot.endTime).toLocaleTimeString('en-IN', {
                              timeStyle: 'short',
                            })}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Select
                  label="Guidance Category *"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MentorshipCategory)}
                  options={MENTORSHIP_CATEGORIES.map((c) => ({ value: c, label: c }))}
                />

                <Input
                  label="Session Topic *"
                  required
                  placeholder="e.g. CS301 mid-sem strategy & tree traversal doubts"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />

                <Textarea
                  label="Additional Notes (Optional)"
                  rows={2}
                  placeholder="Share specific questions so the mentor can prepare..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={conductAccepted}
                    onChange={(e) => setConductAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-indigo-600"
                  />
                  <span>
                    I agree to respectful conduct, punctuality, and academic integrity during this
                    session.
                  </span>
                </label>

                <Button type="submit" variant="primary" isLoading={requestMutation.isPending}>
                  {isAuthenticated ? 'Request Free Pilot Session' : 'Sign In to Request Session'}
                </Button>
              </form>
            )}
          </div>

          {/* Reviews Column */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Verified Session Reviews</h2>
              {mentor.reviewCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  {mentor.averageRating.toFixed(1)} ({mentor.reviewCount})
                </span>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="text-xs text-slate-500">
                No completed session reviews yet. Reviews can only be submitted after a session is
                verified complete.
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">
                        {rev.mentee?.name || 'Verified Student'}
                      </span>
                      <span className="font-bold text-amber-600">{rev.rating} / 5 ★</span>
                    </div>
                    {rev.comment && <p className="text-slate-600 leading-relaxed">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

