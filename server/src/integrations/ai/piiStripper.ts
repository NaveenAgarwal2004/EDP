export interface PiiScrubResult {
  sanitized: string;
  redactedCount: number;
}

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const INDIAN_OR_INTL_PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{5}[\s.-]?\d{5}\b/g;
const BEARER_OR_KEY_REGEX = /\b(?:Bearer\s+[A-Za-z0-9._-]+|AIza[0-9A-Za-z-_]{20,}|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\b/g;
const QUERY_SECRET_REGEX = /([?&](?:token|sig|key|secret|password|phone|email)=)[^&\s]+/gi;

/**
 * Scrub common personal identifiers (emails, phone numbers, JWTs/API keys, secret query params)
 * BEFORE any optional external AI call or response generation.
 */
export const stripPii = (raw?: string): PiiScrubResult => {
  if (!raw) return { sanitized: '', redactedCount: 0 };

  let redactedCount = 0;
  let result = raw;

  const replaceAndCount = (pattern: RegExp, replacement: string) => {
    result = result.replace(pattern, () => {
      redactedCount += 1;
      return replacement;
    });
  };

  replaceAndCount(EMAIL_REGEX, '[redacted-email]');
  replaceAndCount(INDIAN_OR_INTL_PHONE_REGEX, '[redacted-phone]');
  replaceAndCount(BEARER_OR_KEY_REGEX, '[redacted-secret]');
  result = result.replace(QUERY_SECRET_REGEX, (_match, prefix: string) => {
    redactedCount += 1;
    return `${prefix}[redacted]`;
  });

  return {
    sanitized: result.replace(/\s+/g, ' ').trim(),
    redactedCount,
  };
};

