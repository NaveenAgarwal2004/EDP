import React, { useState } from 'react';
import axios from 'axios';
import { Modal, Input, Select, Textarea, Button } from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { useSubmitGuide } from '../hooks/useCampusGuide';
import {
  CAMPUS_GUIDE_CATEGORIES,
  type CampusGuideCategory,
  type GuidanceType,
} from '@/types/campusGuide.types';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface SubmitGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubmitGuideModal: React.FC<SubmitGuideModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const submitMutation = useSubmitGuide();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<CampusGuideCategory>('semester preparation');
  const [guidanceType, setGuidanceType] = useState<GuidanceType>('student_advice');
  const [policySourceUrl, setPolicySourceUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await submitMutation.mutateAsync({
        title,
        summary,
        body,
        category,
        guidanceType: isAdmin ? guidanceType : 'student_advice',
        policySourceUrl: policySourceUrl.trim() || undefined,
      });
      setSuccessMsg(
        isAdmin
          ? 'Guide published cleanly!'
          : 'Submitted for campus moderation review!'
      );
      setTimeout(() => {
        onClose();
        setSuccessMsg(null);
        setTitle('');
        setSummary('');
        setBody('');
        setPolicySourceUrl('');
      }, 1300);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('Could not submit campus guide entry.');
      }
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Contribute to Campus Guide" maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <Input
          label="Guide Title *"
          required
          placeholder="e.g. Navigating Central Library & Lab Printing on Campus"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <Input
          label="Short Summary *"
          required
          placeholder="One or two sentences summarizing what this guide helps with..."
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Category *"
            value={category}
            onChange={(e) => setCategory(e.target.value as CampusGuideCategory)}
            options={CAMPUS_GUIDE_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          {isAdmin ? (
            <Select
              label="Classification *"
              value={guidanceType}
              onChange={(e) => setGuidanceType(e.target.value as GuidanceType)}
              options={[
                { value: 'student_advice', label: 'Student Advice' },
                { value: 'official_policy', label: 'Official University Policy (Admin Only)' },
              ]}
            />
          ) : (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-center">
              Student submissions are published as <strong>Student Advice</strong> after moderator
              review.
            </div>
          )}
        </div>

        {isAdmin && guidanceType === 'official_policy' && (
          <Input
            label="Official University Reference URL (HTTPS) *"
            type="url"
            required
            placeholder="https://jecrcuniversity.edu.in/..."
            value={policySourceUrl}
            onChange={(e) => setPolicySourceUrl(e.target.value)}
          />
        )}

        <Textarea
          label="Full Guide Details *"
          required
          rows={5}
          placeholder="Share practical steps, tips, lab timings, or official rules clearly..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={submitMutation.isPending}>
            {isAdmin ? 'Publish Guide' : 'Submit for Approval'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

