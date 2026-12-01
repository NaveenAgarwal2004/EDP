import React, { useState } from 'react';
import axios from 'axios';
import type { RentalAction, RentalTransaction } from '@/types/rental.types';
import { RentalStatusBadge } from './RentalStatusBadge';
import { useTransitionRental } from '../hooks/useRentals';
import { Button, Input, Textarea } from '@/components/ui';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Handshake,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

interface RentalTransactionCardProps {
  rental: RentalTransaction;
  currentUserId: string;
}

export const RentalTransactionCard: React.FC<RentalTransactionCardProps> = ({
  rental,
  currentUserId,
}) => {
  const isOwner =
    rental.owner?._id === currentUserId || rental.owner?.id === currentUserId;
  const roleLabel = isOwner ? 'Lending (Owner)' : 'Borrowing (Tenant)';

  const [notesInput, setNotesInput] = useState('');
  const [damageInput, setDamageInput] = useState('');
  const [showDisputeBox, setShowDisputeBox] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const transitionMutation = useTransitionRental();

  const runAction = async (
    action: RentalAction,
    extra?: { agreedTerms?: string; conditionNotes?: string; damageDescription?: string }
  ) => {
    setActionError(null);
    try {
      await transitionMutation.mutateAsync({
        id: rental._id,
        payload: {
          action,
          ...extra,
        },
      });
      setNotesInput('');
      setDamageInput('');
      setShowDisputeBox(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setActionError(err.response.data.message);
      } else {
        setActionError('Could not update rental status. Please retry.');
      }
    }
  };

  const canCancel = ['requested', 'accepted', 'terms_agreed'].includes(rental.status);
  const canDispute = [
    'accepted',
    'terms_agreed',
    'handover_confirmed',
    'active',
    'overdue',
    'returned',
  ].includes(rental.status);

  const needsMyHandoverConfirm =
    (rental.status === 'terms_agreed' || rental.status === 'handover_confirmed') &&
    ((isOwner && !rental.handoverConfirmedByOwner) ||
      (!isOwner && !rental.handoverConfirmedByBorrower));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <RentalStatusBadge status={rental.status} />
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
              {roleLabel}
            </span>
          </div>
          <h3 className="text-base font-bold text-slate-900 truncate">
            {rental.listing?.title || 'Campus Textbook'}
          </h3>
          <p className="text-xs text-slate-500">
            {isOwner
              ? `Borrower: ${rental.borrower?.name || 'Student'}`
              : `Owner: ${rental.owner?.name || 'Student'}`}{' '}
            · ₹{rental.rentalAmount.toLocaleString('en-IN')} / {rental.rentalRatePeriod}
          </p>
        </div>

        <div className="text-xs text-slate-600 flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <Calendar className="w-3.5 h-3.5 text-indigo-600" />
          <span>
            {new Date(rental.startDate).toLocaleDateString('en-IN')} →{' '}
            {new Date(rental.endDate).toLocaleDateString('en-IN')}
          </span>
        </div>
      </div>

      {/* Terms */}
      <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-700 border border-slate-200/80 space-y-1">
        <div className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
          Agreed / Proposed Terms
        </div>
        <p>{rental.agreedTerms || rental.proposedTerms}</p>
        {rental.handoverConditionNotes && (
          <p className="text-slate-500 pt-1">
            <strong>Handover Note:</strong> {rental.handoverConditionNotes}
          </p>
        )}
        {rental.returnConditionNotes && (
          <p className="text-slate-500">
            <strong>Return Note:</strong> {rental.returnConditionNotes}
          </p>
        )}
        {rental.damageReport?.description && (
          <p className="text-rose-700 pt-1">
            <strong>Dispute / Damage Report:</strong> {rental.damageReport.description}
          </p>
        )}
        {rental.disputeResolution?.notes && (
          <p className="text-indigo-700 pt-1">
            <strong>Admin Resolution:</strong> {rental.disputeResolution.notes}
          </p>
        )}
      </div>

      {actionError && (
        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {actionError}
        </div>
      )}

      {/* Optional condition note input when confirming handover or return */}
      {(needsMyHandoverConfirm ||
        (['active', 'overdue'].includes(rental.status) && !isOwner) ||
        (rental.status === 'returned' && isOwner)) && (
        <Input
          label="Condition Notes (Optional)"
          placeholder="e.g. Cover clean, binding intact..."
          value={notesInput}
          onChange={(e) => setNotesInput(e.target.value)}
        />
      )}

      {/* Actor Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {rental.status === 'requested' && isOwner && (
          <>
            <Button
              size="sm"
              variant="primary"
              isLoading={transitionMutation.isPending}
              onClick={() => runAction('accept', { agreedTerms: rental.proposedTerms })}
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
            >
              Accept Request
            </Button>
            <Button
              size="sm"
              variant="danger"
              isLoading={transitionMutation.isPending}
              onClick={() => runAction('reject')}
              leftIcon={<XCircle className="w-3.5 h-3.5" />}
            >
              Decline
            </Button>
          </>
        )}

        {rental.status === 'accepted' && !isOwner && !rental.termsAgreedByBorrower && (
          <Button
            size="sm"
            variant="primary"
            isLoading={transitionMutation.isPending}
            onClick={() => runAction('agree_terms')}
            leftIcon={<Handshake className="w-3.5 h-3.5" />}
          >
            Confirm Rental Terms
          </Button>
        )}

        {needsMyHandoverConfirm && (
          <Button
            size="sm"
            variant="primary"
            isLoading={transitionMutation.isPending}
            onClick={() => runAction('confirm_handover', { conditionNotes: notesInput || undefined })}
            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
          >
            Confirm Book Handover
          </Button>
        )}

        {(rental.status === 'active' || rental.status === 'overdue') && !isOwner && (
          <Button
            size="sm"
            variant="primary"
            isLoading={transitionMutation.isPending}
            onClick={() => runAction('confirm_return', { conditionNotes: notesInput || undefined })}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Mark Book Returned
          </Button>
        )}

        {rental.status === 'returned' && isOwner && (
          <Button
            size="sm"
            variant="primary"
            isLoading={transitionMutation.isPending}
            onClick={() => runAction('confirm_return', { conditionNotes: notesInput || undefined })}
            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
          >
            Confirm Return &amp; Complete Rental
          </Button>
        )}

        {canCancel && (
          <Button
            size="sm"
            variant="secondary"
            isLoading={transitionMutation.isPending}
            onClick={() => runAction('cancel')}
          >
            Cancel Rental
          </Button>
        )}

        {canDispute && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowDisputeBox((prev) => !prev)}
            leftIcon={<AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
            className="text-rose-600 hover:bg-rose-50"
          >
            Report Issue / Dispute
          </Button>
        )}
      </div>

      {showDisputeBox && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
          <Textarea
            label="Describe Damage or Issue *"
            rows={2}
            value={damageInput}
            onChange={(e) => setDamageInput(e.target.value)}
            placeholder="Describe what happened so an admin can mediate..."
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowDisputeBox(false)}>
              Close
            </Button>
            <Button
              size="sm"
              variant="danger"
              isLoading={transitionMutation.isPending}
              onClick={() => runAction('dispute', { damageDescription: damageInput })}
            >
              Submit Dispute
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

