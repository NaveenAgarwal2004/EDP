import React, { useState } from 'react';
import axios from 'axios';
import { Modal, Input, Button } from '@/components/ui';
import { useInitiateExchange } from '../hooks/useListings';
import { CheckCircle2, Mail, IndianRupee, AlertCircle } from 'lucide-react';

interface ConfirmExchangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: string;
  listingTitle: string;
  listingType: 'sell' | 'rent' | 'donate';
  defaultPrice: number;
}

export const ConfirmExchangeModal: React.FC<ConfirmExchangeModalProps> = ({
  isOpen,
  onClose,
  listingId,
  listingTitle,
  listingType,
  defaultPrice,
}) => {
  const [peerEmail, setPeerEmail] = useState('');
  const [agreedPrice, setAgreedPrice] = useState(
    listingType === 'donate' ? '0' : String(defaultPrice)
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const initiateMutation = useInitiateExchange();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const numericPrice = listingType === 'donate' ? 0 : Number(agreedPrice);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setErrorMessage('Enter a valid agreed exchange price.');
      return;
    }

    try {
      await initiateMutation.mutateAsync({
        listingId,
        peerEmail: peerEmail.trim(),
        agreedPrice: numericPrice,
      });
      onClose();
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else {
        setErrorMessage('Could not initiate exchange confirmation.');
      }
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Record Confirmed Exchange" maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-slate-600 leading-relaxed">
          To keep CampusBookExchange metrics honest, completed exchanges are counted only after the
          receiving student confirms receipt of <strong>{listingTitle}</strong> on their dashboard.
        </p>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <Input
          label="Buyer / Recipient Student Email *"
          type="email"
          required
          placeholder="student@jecrcu.edu.in"
          leftIcon={<Mail className="w-4 h-4" />}
          value={peerEmail}
          onChange={(e) => setPeerEmail(e.target.value)}
        />

        <Input
          label={listingType === 'donate' ? 'Donation Amount (₹)' : 'Final Agreed Price (₹) *'}
          type="number"
          min={0}
          disabled={listingType === 'donate'}
          leftIcon={<IndianRupee className="w-4 h-4" />}
          value={listingType === 'donate' ? '0' : agreedPrice}
          onChange={(e) => setAgreedPrice(e.target.value)}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={initiateMutation.isPending}
            leftIcon={<CheckCircle2 className="w-4 h-4" />}
          >
            Send Confirmation Request
          </Button>
        </div>
      </form>
    </Modal>
  );
};

