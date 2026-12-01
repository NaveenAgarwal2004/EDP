import React, { useState } from 'react';
import { Button, Badge } from '@/components/ui';
import { useSearchAssist } from '../hooks/useAiAssist';
import type { SearchAssistSuggestion } from '@/types/ai.types';
import { Sparkles, X } from 'lucide-react';

interface AiSearchAssistBarProps {
  query: string;
  onApplyKeyword: (keyword: string) => void;
  onApplyCourseCode: (courseCode: string) => void;
}

export const AiSearchAssistBar: React.FC<AiSearchAssistBarProps> = ({
  query,
  onApplyKeyword,
  onApplyCourseCode,
}) => {
  const [suggestion, setSuggestion] = useState<SearchAssistSuggestion | null>(null);
  const searchAssistMutation = useSearchAssist();

  if (query.trim().length < 2 && !suggestion) {
    return null;
  }

  return (
    <div className="space-y-2">
      {query.trim().length >= 2 && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            disabled={searchAssistMutation.isPending}
            onClick={async () => {
              const res = await searchAssistMutation.mutateAsync({ query: query.trim() });
              if (res.success && res.data) {
                setSuggestion(res.data);
              }
            }}
            className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-semibold disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {searchAssistMutation.isPending
                ? 'Expanding course terms...'
                : 'Expand Course Synonyms & Subject Codes'}
            </span>
          </button>
        </div>
      )}

      {suggestion && (
        <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral" size="sm">
              {suggestion.source === 'ai' ? 'AI Suggested' : 'Smart Helper'}
            </Badge>
            {suggestion.inferredCourseCodes.map((code) => (
              <Button
                key={code}
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => onApplyCourseCode(code)}
              >
                Course: {code}
              </Button>
            ))}
            {suggestion.normalizedKeywords.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => onApplyKeyword(kw)}
                className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-semibold hover:bg-indigo-600 hover:text-white transition-colors"
              >
                Search “{kw}”
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="Close search helper"
            onClick={() => setSuggestion(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

