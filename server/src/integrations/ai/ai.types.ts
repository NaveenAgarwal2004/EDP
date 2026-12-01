export type AiAssistSource = 'ai' | 'deterministic_fallback';

export interface ListingAssistInput {
  rawTitle?: string;
  filenameHint?: string;
  ocrText?: string;
  isbn?: string;
  condition?: string;
  mrp?: number;
}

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

export interface SearchAssistInput {
  query: string;
  campus?: string;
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

export interface MentorMatchAssistInput {
  goalText: string;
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

export interface AiProviderAdapter {
  readonly providerName: string;
  isConfigured(): boolean;
  suggestListingMetadata(sanitizedInput: ListingAssistInput): Promise<{
    title: string;
    author: string;
    courseCode: string;
    edition: string;
    suggestedDescription: string;
    confidenceNote: string;
  } | null>;
  suggestSearchExpansion(sanitizedQuery: string): Promise<{
    normalizedKeywords: string[];
    inferredCourseCodes: string[];
    clarificationHint: string;
  } | null>;
}

