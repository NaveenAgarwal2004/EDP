import { env } from '../../config/env';
import { AiProviderAdapter, ListingAssistInput } from './ai.types';

const AI_TIMEOUT_MS = 4000;

const parseJsonFromModelText = <T>(text: string): T | null => {
  try {
    const cleaned = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
};

export class GeminiAiAdapter implements AiProviderAdapter {
  readonly providerName = 'gemini';

  isConfigured(): boolean {
    return env.AI_ENABLED === 'true' && Boolean(env.GEMINI_API_KEY?.trim());
  }

  private async callGemini(prompt: string): Promise<string | null> {
    if (!this.isConfigured()) return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        env.GEMINI_MODEL
      )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY as string)}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 300,
          },
        }),
      });

      if (!res.ok) return null;
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return json.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async suggestListingMetadata(sanitizedInput: ListingAssistInput) {
    const prompt = [
      'Extract concise university textbook metadata as strict JSON only.',
      'Keys required: title, author, courseCode, edition, suggestedDescription, confidenceNote.',
      'Never include phone numbers, emails, or prices.',
      `Input: ${JSON.stringify(sanitizedInput)}`,
    ].join('\n');

    const rawText = await this.callGemini(prompt);
    if (!rawText) return null;

    const parsed = parseJsonFromModelText<{
      title?: string;
      author?: string;
      courseCode?: string;
      edition?: string;
      suggestedDescription?: string;
      confidenceNote?: string;
    }>(rawText);

    if (!parsed || typeof parsed.title !== 'string') return null;

    return {
      title: parsed.title.slice(0, 150),
      author: (parsed.author || '').slice(0, 100),
      courseCode: (parsed.courseCode || '').slice(0, 20),
      edition: (parsed.edition || '').slice(0, 40),
      suggestedDescription: (parsed.suggestedDescription || '').slice(0, 500),
      confidenceNote:
        (parsed.confidenceNote || '').slice(0, 200) ||
        'AI-assisted suggestion. Review carefully before publishing.',
    };
  }

  async suggestSearchExpansion(sanitizedQuery: string) {
    const prompt = [
      'Normalize a student textbook search query into strict JSON only.',
      'Keys required: normalizedKeywords (string[]), inferredCourseCodes (string[]), clarificationHint (string).',
      `Query: ${JSON.stringify(sanitizedQuery)}`,
    ].join('\n');

    const rawText = await this.callGemini(prompt);
    if (!rawText) return null;

    const parsed = parseJsonFromModelText<{
      normalizedKeywords?: string[];
      inferredCourseCodes?: string[];
      clarificationHint?: string;
    }>(rawText);

    if (!parsed || !Array.isArray(parsed.normalizedKeywords)) return null;

    return {
      normalizedKeywords: parsed.normalizedKeywords.slice(0, 6).map(String),
      inferredCourseCodes: Array.isArray(parsed.inferredCourseCodes)
        ? parsed.inferredCourseCodes.slice(0, 4).map(String)
        : [],
      clarificationHint: String(parsed.clarificationHint || '').slice(0, 200),
    };
  }
}

export const defaultAiAdapter: AiProviderAdapter = new GeminiAiAdapter();

