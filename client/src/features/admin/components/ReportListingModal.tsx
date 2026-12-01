import React, { useState } from 'react';
import { Modal, Select, Button, Textarea } from '@/components/ui';
import { adminApi } from '@/features/admin/services/adminApi';
import type { ReportReason } from '@/features/admin/types/admin.types';
import { Flag, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

interface ReportListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: string;
  listingTitle: string;
}

const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'Inappropriate content', label: 'Inappropriate or offensive content' },
  { value: 'Wrong price / scam', label: 'Misleading price or suspected scam' },
  { value: 'Fake book / copyright', label: 'Pirated photocopy or fake edition' },
  { value: 'Already sold', label: 'Listing is already sold or inactive' },
  { value: 'Other', label: 'Other issue' },
];

export const ReportListingModal: React.FC<ReportListingModalProps> = ({
  isOpen,
  onClose,
  listingId,
  listingTitle,
}) => {
  const [reason, setReason] = useState<ReportReason>('Inappropriate content');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await adminApi.reportListing(listingId, reason, details);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Failed to submit report');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report Textbook Listing" maxWidth="md">
      {isSuccess ? (
        <div className="py-6 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Report Received</h3>
          <p className="text-xs text-slate-500">
            Thank you for helping keep our campus exchange trusted. Our moderators will review this listing shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Reporting book:</span>{' '}
            <span className="font-medium truncate max-w-xs block">{listingTitle}</span>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reason for Reporting <span className="text-red-500">*</span>
            </label>
            <Select
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              options={REPORT_REASONS}
            />
          </div>

          <Textarea
            label="Additional Details (Optional)"
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Provide any details to help campus moderators investigate..."
          />

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="secondary" onClick={onClose} size="sm">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isSubmitting}
              leftIcon={<Flag className="w-3.5 h-3.5" />}
            >
              Submit Report
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
