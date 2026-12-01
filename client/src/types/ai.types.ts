export type AiAssistSource = 'ai' | 'deterministic_fallback';

export interface ListingAssistSuggestion {
  title: string;
  author: string;
  courseCode: string;
  edition: string;
  isbn: string;
  suggestedDescription: string;
  suggestedPriceInr: number | null;
  confidenceNote: string;
  source: AiAssistSource;
  cached: boolean;
  redactedPiiCount: number;
  requiresUserConfirmation: true;
}

export interface SearchAssistSuggestion {
  originalQuery: string;
  normalizedKeywords: string[];
  inferredCourseCodes: string[];
  clarificationHint: string;
  source: AiAssistSource;
  cached: boolean;
  redactedPiiCount: number;
  requiresUserConfirmation: true;
}

export interface MentorMatchAssistSuggestion {
  suggestedCategories: string[];
  suggestedSubjects: string[];
  sessionPromptDraft: string;
  source: AiAssistSource;
  cached: boolean;
  redactedPiiCount: number;
  requiresUserConfirmation: true;
}

