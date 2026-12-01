import React, { useState } from 'react';
import { Button, Badge, Input } from '@/components/ui';
import { useListingAssist } from '../hooks/useAiAssist';
import type { ListingAssistSuggestion } from '@/types/ai.types';
import { Sparkles, CheckCircle2, X, ShieldCheck } from 'lucide-react';

interface AiListingAssistPanelProps {
  currentTitle?: string;
  currentIsbn?: string;
  currentCondition?: string;
  currentMrp?: number;
  onApplyConfirmed: (suggestion: ListingAssistSuggestion) => void;
}

const mapCondition = (
  val?: string
): 'new' | 'like_new' | 'good' | 'fair' | undefined => {
  if (!val) return undefined;
  const lower = val.toLowerCase();
  if (lower === 'new') return 'new';
  if (lower.includes('like')) return 'like_new';
  if (lower === 'fair') return 'fair';
  return 'good';
};

export const AiListingAssistPanel: React.FC<AiListingAssistPanelProps> = ({
  currentTitle,
  currentIsbn,
  currentCondition,
  currentMrp,
  onApplyConfirmed,
}) => {
  const [hintInput, setHintInput] = useState('');
  const [pendingSuggestion, setPendingSuggestion] =
    useState<ListingAssistSuggestion | null>(null);
  const assistMutation = useListingAssist();

  const handleGenerate = async () => {
    const raw = hintInput.trim() || (currentTitle || '').trim();
    if (raw.length < 2 && !(currentIsbn && currentIsbn.trim().length >= 10)) {
      return;
    }
    const res = await assistMutation.mutateAsync({
      rawTitle: raw || undefined,
      isbn: currentIsbn?.trim() || undefined,
      condition: mapCondition(currentCondition),
      mrp: typeof currentMrp === 'number' && !Number.isNaN(currentMrp) ? currentMrp : undefined,
    });
    if (res.success && res.data) {
      setPendingSuggestion(res.data);
    }
  };

  return (
    <div className="p-4 bg-indigo-50/50 border border-indigo-200 rounded-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-900">
            Smart Listing Helper (Optional · Review Before Apply)
          </span>
        </div>
        <span className="text-[11px] text-slate-500">
          Works offline cleanly via ISBN &amp; campus heuristics
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          type="text"
          placeholder="Paste rough title or cover text (e.g. Cormen DSA 3rd Ed CS301)..."
          value={hintInput}
          onChange={(e) => setHintInput(e.target.value)}
          className="bg-white"
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="shrink-0"
          isLoading={assistMutation.isPending}
          onClick={handleGenerate}
        >
          Suggest Book Details
        </Button>
      </div>

      {assistMutation.isError && (
        <p className="text-xs text-rose-600">
          Helper unavailable right now — fill the form manually as usual.
        </p>
      )}

      {pendingSuggestion && (
        <div className="bg-white border border-indigo-200 rounded-xl p-4 space-y-3 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge
                variant={pendingSuggestion.source === 'ai' ? 'primary' : 'neutral'}
                size="sm"
              >
                {pendingSuggestion.source === 'ai'
                  ? 'AI Assisted Draft'
                  : 'Offline Smart Helper'}
              </Badge>
              {pendingSuggestion.cached && (
                <span className="text-[11px] text-slate-400">Cached</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPendingSuggestion(null)}
              aria-label="Discard draft"
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
            {pendingSuggestion.title && (
              <div>
                <span className="font-semibold text-slate-500">Title:</span>{' '}
                {pendingSuggestion.title}
              </div>
            )}
            {pendingSuggestion.author && (
              <div>
                <span className="font-semibold text-slate-500">Author:</span>{' '}
                {pendingSuggestion.author}
              </div>
            )}
            {pendingSuggestion.courseCode && (
              <div>
                <span className="font-semibold text-slate-500">Course Code:</span>{' '}
                {pendingSuggestion.courseCode}
              </div>
            )}
            {pendingSuggestion.edition && (
              <div>
                <span className="font-semibold text-slate-500">Edition:</span>{' '}
                {pendingSuggestion.edition}
              </div>
            )}
          </div>

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>{pendingSuggestion.confidenceNote}</span>
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="primary"
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
              onClick={() => {
                onApplyConfirmed(pendingSuggestion);
                setPendingSuggestion(null);
              }}
            >
              Apply Draft
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setPendingSuggestion(null)}
            >
              Discard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

