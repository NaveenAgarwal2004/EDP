import React, { useState } from 'react';
import axios from 'axios';
import type { MentorAvailabilitySlot, MentorProfile } from '@/types/mentorship.types';
import {
  useAddAvailabilitySlot,
  useDeleteAvailabilitySlot,
  useUpdateMentorProfile,
} from '../hooks/useMentorship';
import { Badge, Button, Input } from '@/components/ui';
import { Calendar, PauseCircle, PlayCircle, PlusCircle, Trash2 } from 'lucide-react';

interface AvailabilityManagerProps {
  profile: MentorProfile;
  availability: MentorAvailabilitySlot[];
}

export const AvailabilityManager: React.FC<AvailabilityManagerProps> = ({
  profile,
  availability,
}) => {
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addSlotMutation = useAddAvailabilitySlot();
  const deleteSlotMutation = useDeleteAvailabilitySlot();
  const updateProfileMutation = useUpdateMentorProfile();

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await addSlotMutation.mutateAsync({
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
      });
      setStartTime('');
      setEndTime('');
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('Could not add availability slot.');
      }
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">Your Mentor Profile &amp; Slots</h3>
            <Badge
              variant={
                profile.status === 'approved'
                  ? 'success'
                  : profile.status === 'pending'
                  ? 'warning'
                  : 'danger'
              }
            >
              Status: {profile.status}
            </Badge>
          </div>
          {profile.moderationNote && (
            <p className="text-xs text-slate-500">Moderation note: {profile.moderationNote}</p>
          )}
        </div>

        <Button
          size="sm"
          variant={profile.isPaused ? 'primary' : 'secondary'}
          isLoading={updateProfileMutation.isPending}
          onClick={() => updateProfileMutation.mutate({ isPaused: !profile.isPaused })}
          leftIcon={
            profile.isPaused ? (
              <PlayCircle className="w-4 h-4" />
            ) : (
              <PauseCircle className="w-4 h-4" />
            )
          }
        >
          {profile.isPaused ? 'Resume Discovery' : 'Pause Availability'}
        </Button>
      </div>

      {errorMsg && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleAddSlot} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <Input
          label="Slot Start *"
          type="datetime-local"
          required
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
        <Input
          label="Slot End *"
          type="datetime-local"
          required
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={addSlotMutation.isPending}
          leftIcon={<PlusCircle className="w-4 h-4" />}
        >
          Add Open Slot
        </Button>
      </form>

      <div className="space-y-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Upcoming Time Slots ({availability.length})
        </h4>
        {availability.length === 0 ? (
          <p className="text-xs text-slate-500">
            No upcoming availability slots added yet. Add a time window so students can request
            sessions.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {availability.map((slot) => (
              <div
                key={slot._id}
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="min-w-0 truncate">
                    <div className="font-semibold text-slate-800">
                      {new Date(slot.startTime).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </div>
                    <div className="text-slate-500">
                      Until{' '}
                      {new Date(slot.endTime).toLocaleTimeString('en-IN', {
                        timeStyle: 'short',
                      })}{' '}
                      · {slot.isBooked ? 'Booked' : 'Open'}
                    </div>
                  </div>
                </div>

                {!slot.isBooked && (
                  <button
                    type="button"
                    aria-label="Remove availability slot"
                    disabled={deleteSlotMutation.isPending}
                    onClick={() => deleteSlotMutation.mutate(slot._id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

