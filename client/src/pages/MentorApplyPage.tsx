import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { Button, Input, Select, Textarea } from '@/components/ui';
import { useApplyMentor, useMyMentorProfile } from '@/features/mentorship';
import { MENTORSHIP_CATEGORIES, type MentorshipCategory } from '@/types/mentorship.types';
import { AlertCircle, CheckCircle2, GraduationCap } from 'lucide-react';

export const MentorApplyPage: React.FC = () => {
  const navigate = useNavigate();
  const myProfileQuery = useMyMentorProfile(true);
  const applyMutation = useApplyMentor();

  const [selectedCategories, setSelectedCategories] = useState<MentorshipCategory[]>([
    'academic guidance',
  ]);
  const [expertiseText, setExpertiseText] = useState('');
  const [subjectsText, setSubjectsText] = useState('');
  const [bio, setBio] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [sessionDurationMinutes, setSessionDurationMinutes] = useState<15 | 30 | 45 | 60>(30);
  const [shareContactOnAccept, setShareContactOnAccept] = useState(true);
  const [conductAccepted, setConductAccepted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleCategory = (cat: MentorshipCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedCategories.length === 0) {
      setErrorMsg('Select at least one mentorship category.');
      return;
    }
    if (!conductAccepted) {
      setErrorMsg('You must accept the Campus Mentorship Code of Conduct.');
      return;
    }

    const expertise = expertiseText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const subjects = subjectsText
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    try {
      await applyMutation.mutateAsync({
        categories: selectedCategories,
        expertise,
        subjects,
        bio,
        experienceSummary,
        sessionDurationMinutes,
        shareContactOnAccept,
        conductAccepted: true,
      });
      navigate('/dashboard');
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('Could not submit mentor application.');
      }
    }
  };

  const existingProfile = myProfileQuery.data?.data?.profile;

  return (
    <PageWrapper>
      <MetaTags title="Apply as a Campus Mentor" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase">
            <GraduationCap className="w-4 h-4" />
            <span>Free Pilot Program</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Opt In as a Senior Mentor
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Share semester strategies, technical skills, and project guidance with juniors. All
            mentor profiles are reviewed by campus administrators before public listing.
          </p>
        </div>

        {existingProfile ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>Your Mentor Application Status: {existingProfile.status.toUpperCase()}</span>
            </div>
            <p className="text-xs text-slate-600">
              Manage your availability time slots and pause status from your Dashboard → Mentorship
              tab.
            </p>
            <Button variant="primary" size="sm" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5"
          >
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Mentorship Categories *
              </label>
              <div className="flex flex-wrap gap-2">
                {MENTORSHIP_CATEGORIES.map((cat) => {
                  const selected = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize border transition-colors ${
                        selected
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Key Skills / Expertise (Comma-separated)"
                placeholder="e.g. DSA, React, Node.js, GATE Prep"
                value={expertiseText}
                onChange={(e) => setExpertiseText(e.target.value)}
              />
              <Input
                label="Course Codes Covered (Comma-separated)"
                placeholder="e.g. CS301, CS402, EC201"
                value={subjectsText}
                onChange={(e) => setSubjectsText(e.target.value)}
              />
            </div>

            <Textarea
              label="Mentor Bio * (min 20 characters)"
              required
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Introduce your academic background and how you can help juniors..."
            />

            <Input
              label="Experience / Achievements Summary (Optional)"
              placeholder="e.g. TA for Data Structures, 2 internships, Hackathon finalist"
              value={experienceSummary}
              onChange={(e) => setExperienceSummary(e.target.value)}
            />

            <Select
              label="Default Session Duration"
              value={String(sessionDurationMinutes)}
              onChange={(e) =>
                setSessionDurationMinutes(Number(e.target.value) as 15 | 30 | 45 | 60)
              }
              options={[
                { value: '15', label: '15 minutes' },
                { value: '30', label: '30 minutes' },
                { value: '45', label: '45 minutes' },
                { value: '60', label: '60 minutes' },
              ]}
            />

            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={shareContactOnAccept}
                onChange={(e) => setShareContactOnAccept(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                Share my campus email / allowed phone with mentees only after I accept a session
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200">
              <input
                type="checkbox"
                checked={conductAccepted}
                onChange={(e) => setConductAccepted(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                <strong>Code of Conduct:</strong> I agree to mentor respectfully during the free
                campus pilot, protect mentee privacy, never share exam leaks/pirated material, and
                meet in safe public campus spaces or verified channels.
              </span>
            </label>

            <Button type="submit" variant="primary" isLoading={applyMutation.isPending}>
              Submit Mentor Application
            </Button>
          </form>
        )}
      </div>
    </PageWrapper>
  );
};

