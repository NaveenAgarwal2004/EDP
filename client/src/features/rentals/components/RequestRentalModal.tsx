import React, { useState } from 'react';
import axios from 'axios';
import { Modal, Input, Textarea, Button } from '@/components/ui';
import { useCreateRental } from '../hooks/useRentals';
import { Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';

interface RequestRentalModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: string;
  listingTitle: string;
  rentalAmount: number;
  rentalRatePeriod?: string;
}

const getDefaultDates = (): { start: string; end: string } => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() + 1);
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 30);
  return {
    start: startDate.toISOString().split('T')[0],
    end: endDate.toISOString().split('T')[0],
  };
};

export const RequestRentalModal: React.FC<RequestRentalModalProps> = ({
  isOpen,
  onClose,
  listingId,
  listingTitle,
  rentalAmount,
  rentalRatePeriod = 'semester',
}) => {
  const [defaults] = useState(getDefaultDates);
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [proposedTerms, setProposedTerms] = useState(
    'Meet at Central Library desk during campus hours, return clean without torn pages.'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const createRentalMutation = useCreateRental();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await createRentalMutation.mutateAsync({
        listingId,
        startDate,
        endDate,
        proposedTerms,
      });
      setSuccessMsg('Rental request sent! Manage next steps from your Dashboard → Rentals tab.');
      setTimeout(() => {
        onClose();
        setSuccessMsg(null);
      }, 1500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('Failed to submit rental request. Please verify dates and try again.');
      }
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Request Textbook Rental" maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 space-y-1">
          <div className="font-bold">{listingTitle}</div>
          <div>
            Agreed Peer Fee: <strong>₹{rentalAmount.toLocaleString('en-IN')}</strong> per{' '}
            {rentalRatePeriod} (settled directly on campus — no online payment or deposit collected
            by platform).
          </div>
        </div>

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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Rental Start Date *"
            type="date"
            required
            leftIcon={<Calendar className="w-4 h-4" />}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="Expected Return Date *"
            type="date"
            required
            leftIcon={<Calendar className="w-4 h-4" />}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <Textarea
          label="Proposed Handover & Return Terms *"
          rows={3}
          required
          value={proposedTerms}
          onChange={(e) => setProposedTerms(e.target.value)}
          placeholder="Specify meetup location, care expectations, and return schedule..."
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={createRentalMutation.isPending}>
            Send Rental Request
          </Button>
        </div>
      </form>
    </Modal>
  );
};

