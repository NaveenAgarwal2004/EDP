import React, { useState } from 'react';
import axios from 'axios';
import type { MentorshipSession, SessionAction } from '@/types/mentorship.types';
import { SessionStatusBadge } from './SessionStatusBadge';
import { useSubmitMentorReview, useTransitionSession } from '../hooks/useMentorship';
import { Button, Input, Textarea } from '@/components/ui';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Star,
  AlertTriangle,
  Phone,
  Mail,
} from 'lucide-react';

interface SessionCardProps {
  session: MentorshipSession;
  currentUserId: string;
}

export const SessionCard: React.FC<SessionCardProps> = ({ session, currentUserId }) => {
  const isMentor = session.mentor?._id === currentUserId || session.mentor?.id === currentUserId;
  const peer = isMentor ? session.mentee : session.mentor;

  const [meetingNoteInput, setMeetingNoteInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const transitionMutation = useTransitionSession();
  const reviewMutation = useSubmitMentorReview();

  const runAction = async (
    action: SessionAction,
    extra?: { meetingNote?: string; reason?: string }
  ) => {
    setActionError(null);
    try {
      await transitionMutation.mutateAsync({
        id: session._id,
        action,
        ...extra,
      });
      setMeetingNoteInput('');
      setReasonInput('');
      setShowReportForm(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setActionError(err.response.data.message);
      } else {
        setActionError('Could not update session state.');
      }
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    try {
      await reviewMutation.mutateAsync({
        sessionId: session._id,
        rating,
        comment,
      });
      setShowReviewForm(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setActionError(err.response.data.message);
      } else {
        setActionError('Could not submit review.');
      }
    }
  };

  const iConfirmedCompletion = isMentor
    ? session.confirmedCompletedByMentor
    : session.confirmedCompletedByMentee;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <SessionStatusBadge status={session.status} />
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
              {isMentor ? 'Role: Mentor' : 'Role: Mentee'}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 capitalize">
              {session.category}
            </span>
          </div>
          <h4 className="text-base font-bold text-slate-900">{session.topic}</h4>
          <p className="text-xs text-slate-500">
            With <strong>{peer?.name || 'Campus Peer'}</strong> ·{' '}
            {session.isPilotFree ? 'Free Pilot (₹0)' : `₹${session.sessionFee}`}
          </p>
        </div>

        <div className="text-xs text-slate-600 flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <Calendar className="w-3.5 h-3.5 text-indigo-600" />
          <span>
            {new Date(session.scheduledStart).toLocaleString('en-IN', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </span>
        </div>
      </div>

      {(session.notes || session.meetingNote || session.disputeReason) && (
        <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-700 border border-slate-200/80 space-y-1">
          {session.notes && (
            <p>
              <strong>Student Notes:</strong> {session.notes}
            </p>
          )}
          {session.meetingNote && (
            <p className="text-indigo-800">
              <strong>Coordination Note:</strong> {session.meetingNote}
            </p>
          )}
          {session.disputeReason && (
            <p className="text-rose-700">
              <strong>Report / Reason:</strong> {session.disputeReason}
            </p>
          )}
        </div>
      )}

      {/* Private Contact Info Revealed Only After Acceptance */}
      {(session.status === 'accepted' || session.status === 'completed') &&
        (peer?.email || peer?.phone) && (
          <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
            {peer.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                {peer.email}
              </span>
            )}
            {peer.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                {peer.phone}
              </span>
            )}
          </div>
        )}

      {actionError && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {actionError}
        </div>
      )}

      {session.status === 'requested' && isMentor && (
        <Input
          label="Campus Meetup / Coordination Note (Optional)"
          placeholder="e.g. Meet at Central Library reading hall"
          value={meetingNoteInput}
          onChange={(e) => setMeetingNoteInput(e.target.value)}
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        {session.status === 'requested' && isMentor && (
          <>
            <Button
              size="sm"
              variant="primary"
              isLoading={transitionMutation.isPending}
              onClick={() => runAction('accept', { meetingNote: meetingNoteInput || undefined })}
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
            >
              Accept Session
            </Button>
            <Button
              size="sm"
              variant="danger"
              isLoading={transitionMutation.isPending}
              onClick={() => runAction('decline')}
              leftIcon={<XCircle className="w-3.5 h-3.5" />}
            >
              Decline
            </Button>
          </>
        )}

        {(session.status === 'requested' || session.status === 'accepted') && (
          <Button
            size="sm"
            variant="secondary"
            isLoading={transitionMutation.isPending}
            onClick={() => runAction('cancel')}
          >
            Cancel Session
          </Button>
        )}

        {session.status === 'accepted' && !iConfirmedCompletion && (
          <Button
            size="sm"
            variant="primary"
            isLoading={transitionMutation.isPending}
            onClick={() => runAction('complete')}
            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
          >
            Confirm Completed
          </Button>
        )}

        {session.status === 'accepted' && iConfirmedCompletion && (
          <span className="text-xs font-medium text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
            Waiting for peer confirmation
          </span>
        )}

        {session.status === 'completed' && !isMentor && !session.isReviewed && (
          <Button
            size="sm"
            variant="primary"
            onClick={() => setShowReviewForm((p) => !p)}
            leftIcon={<Star className="w-3.5 h-3.5" />}
          >
            Rate &amp; Review Mentor
          </Button>
        )}

        {['accepted', 'completed', 'no_show'].includes(session.status) && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowReportForm((p) => !p)}
            leftIcon={<AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
            className="text-rose-600 hover:bg-rose-50"
          >
            Report / Flag Issue
          </Button>
        )}
      </div>

      {showReviewForm && (
        <form
          onSubmit={handleReviewSubmit}
          className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <label htmlFor={`rating-${session._id}`}>Rating:</label>
            <select
              id={`rating-${session._id}`}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs"
            >
              {[5, 4, 3, 2, 1].map((val) => (
                <option key={val} value={val}>
                  {val} Star{val > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>
          <Textarea
            label="Session Feedback"
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share how helpful this session was for your semester prep..."
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowReviewForm(false)}>
              Cancel
            </Button>
            <Button size="sm" type="submit" variant="primary" isLoading={reviewMutation.isPending}>
              Submit Review
            </Button>
          </div>
        </form>
      )}

      {showReportForm && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
          <Textarea
            label="Issue / Conduct / No-Show Details *"
            rows={2}
            value={reasonInput}
            onChange={(e) => setReasonInput(e.target.value)}
            placeholder="Explain what happened for campus moderator review..."
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowReportForm(false)}>
              Close
            </Button>
            {session.status === 'accepted' && (
              <Button
                size="sm"
                variant="danger"
                isLoading={transitionMutation.isPending}
                onClick={() => runAction('no_show', { reason: reasonInput })}
              >
                Flag No-Show
              </Button>
            )}
            <Button
              size="sm"
              variant="danger"
              isLoading={transitionMutation.isPending}
              onClick={() => runAction('dispute', { reason: reasonInput })}
            >
              Submit Report / Dispute
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

