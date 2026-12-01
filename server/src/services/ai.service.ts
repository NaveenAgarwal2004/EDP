import {
  AiProviderAdapter,
  ListingAssistInput,
  ListingAssistSuggestion,
  MentorMatchAssistInput,
  MentorMatchAssistSuggestion,
  SearchAssistInput,
  SearchAssistSuggestion,
  aiCache,
  defaultAiAdapter,
  runDeterministicListingAssist,
  runDeterministicMentorAssist,
  runDeterministicSearchAssist,
  stripPii,
} from '../integrations/ai';

export const generateListingSuggestion = async (
  input: ListingAssistInput,
  adapter: AiProviderAdapter = defaultAiAdapter
): Promise<ListingAssistSuggestion> => {
  const titleScrub = stripPii(input.rawTitle);
  const ocrScrub = stripPii(input.ocrText);
  const fileScrub = stripPii(input.filenameHint);
  const redactedPiiCount =
    titleScrub.redactedCount + ocrScrub.redactedCount + fileScrub.redactedCount;

  const sanitizedInput: ListingAssistInput = {
    rawTitle: titleScrub.sanitized || undefined,
    ocrText: ocrScrub.sanitized || undefined,
    filenameHint: fileScrub.sanitized || undefined,
    isbn: input.isbn?.trim() || undefined,
    condition: input.condition,
    mrp: input.mrp,
  };

  const cacheKey = `listing:${JSON.stringify(sanitizedInput)}`;
  const hit = aiCache.get<ListingAssistSuggestion>(cacheKey);
  if (hit) {
    return {
      ...hit,
      cached: true,
      redactedPiiCount: hit.redactedPiiCount + redactedPiiCount,
    };
  }

  const deterministic = runDeterministicListingAssist(sanitizedInput);
  let aiResult = null;
  if (adapter.isConfigured()) {
    aiResult = await adapter.suggestListingMetadata(sanitizedInput);
  }

  const result: ListingAssistSuggestion = {
    title: aiResult?.title || deterministic.title,
    author: aiResult?.author || deterministic.author,
    courseCode: aiResult?.courseCode || deterministic.courseCode,
    edition: aiResult?.edition || deterministic.edition,
    isbn: deterministic.isbn,
    suggestedDescription: aiResult?.suggestedDescription || deterministic.suggestedDescription,
    suggestedPriceInr: deterministic.suggestedPriceInr,
    confidenceNote: aiResult?.confidenceNote || deterministic.confidenceNote,
    source: aiResult ? 'ai' : 'deterministic_fallback',
    cached: false,
    redactedPiiCount,
    requiresUserConfirmation: true,
  };

  aiCache.set(cacheKey, result);
  return result;
};

export const generateSearchSuggestion = async (
  input: SearchAssistInput,
  adapter: AiProviderAdapter = defaultAiAdapter
): Promise<SearchAssistSuggestion> => {
  const scrubbed = stripPii(input.query);
  const cacheKey = `search:${scrubbed.sanitized.toLowerCase()}`;
  const hit = aiCache.get<SearchAssistSuggestion>(cacheKey);
  if (hit) {
    return {
      ...hit,
      cached: true,
      redactedPiiCount: hit.redactedPiiCount + scrubbed.redactedCount,
    };
  }

  const deterministic = runDeterministicSearchAssist({ query: scrubbed.sanitized });
  let aiResult = null;
  if (adapter.isConfigured()) {
    aiResult = await adapter.suggestSearchExpansion(scrubbed.sanitized);
  }

  const result: SearchAssistSuggestion = {
    originalQuery: scrubbed.sanitized,
    normalizedKeywords: aiResult?.normalizedKeywords.length
      ? aiResult.normalizedKeywords
      : deterministic.normalizedKeywords,
    inferredCourseCodes: aiResult?.inferredCourseCodes.length
      ? aiResult.inferredCourseCodes
      : deterministic.inferredCourseCodes,
    clarificationHint: aiResult?.clarificationHint || deterministic.clarificationHint,
    source: aiResult ? 'ai' : 'deterministic_fallback',
    cached: false,
    redactedPiiCount: scrubbed.redactedCount,
    requiresUserConfirmation: true,
  };

  aiCache.set(cacheKey, result);
  return result;
};

export const generateMentorMatchSuggestion = async (
  input: MentorMatchAssistInput
): Promise<MentorMatchAssistSuggestion> => {
  const scrubbed = stripPii(input.goalText);
  const cacheKey = `mentor:${scrubbed.sanitized.toLowerCase()}`;
  const hit = aiCache.get<MentorMatchAssistSuggestion>(cacheKey);
  if (hit) {
    return {
      ...hit,
      cached: true,
      redactedPiiCount: hit.redactedPiiCount + scrubbed.redactedCount,
    };
  }

  const deterministic = runDeterministicMentorAssist({ goalText: scrubbed.sanitized });
  const result: MentorMatchAssistSuggestion = {
    ...deterministic,
    source: 'deterministic_fallback',
    cached: false,
    redactedPiiCount: scrubbed.redactedCount,
    requiresUserConfirmation: true,
  };

  aiCache.set(cacheKey, result);
  return result;
};

