import {
  ListingAssistInput,
  MentorMatchAssistInput,
  SearchAssistInput,
} from './ai.types';

interface SubjectHeuristic {
  keywords: string[];
  courseCode: string;
  expandedTerms: string[];
  defaultAuthor?: string;
}

const SUBJECT_HEURISTICS: SubjectHeuristic[] = [
  {
    keywords: ['dsa', 'data structure', 'algorithm', 'cormen', 'clrs', 'trees', 'graphs'],
    courseCode: 'CS301',
    expandedTerms: ['Data Structures', 'Algorithms', 'CS301'],
    defaultAuthor: 'Thomas H. Cormen',
  },
  {
    keywords: ['os', 'operating system', 'silberschatz', 'tanenbaum', 'galvin', 'process scheduling'],
    courseCode: 'CS401',
    expandedTerms: ['Operating Systems', 'OS Concepts', 'CS401'],
    defaultAuthor: 'Abraham Silberschatz',
  },
  {
    keywords: ['dbms', 'database', 'sql', 'korth', 'navathe', 'normalization'],
    courseCode: 'CS402',
    expandedTerms: ['Database Management Systems', 'SQL', 'CS402'],
    defaultAuthor: 'Henry F. Korth',
  },
  {
    keywords: ['cn', 'network', 'computer networks', 'forouzan', 'tcp/ip'],
    courseCode: 'CS501',
    expandedTerms: ['Computer Networks', 'TCP/IP', 'CS501'],
    defaultAuthor: 'Behrouz A. Forouzan',
  },
  {
    keywords: ['toc', 'automata', 'compiler', 'ullman', 'computation'],
    courseCode: 'CS502',
    expandedTerms: ['Theory of Computation', 'Automata', 'CS502'],
    defaultAuthor: 'John E. Hopcroft',
  },
  {
    keywords: ['ml', 'machine learning', 'ai', 'artificial intelligence', 'russell', 'deep learning'],
    courseCode: 'CS601',
    expandedTerms: ['Machine Learning', 'Artificial Intelligence', 'CS601'],
  },
  {
    keywords: ['oop', 'java', 'python', 'c++', 'programming', 'balagurusamy', 'yashavant', 'let us c'],
    courseCode: 'CS201',
    expandedTerms: ['Programming', 'Object Oriented Programming', 'CS201'],
  },
  {
    keywords: ['math', 'mathematics', 'calculus', 'kreyszig', 'grewal', 'linear algebra', 'discrete'],
    courseCode: 'MA101',
    expandedTerms: ['Engineering Mathematics', 'Calculus', 'MA101'],
    defaultAuthor: 'B.S. Grewal',
  },
  {
    keywords: ['physics', 'optics', 'quantum', 'engineering physics'],
    courseCode: 'PH101',
    expandedTerms: ['Engineering Physics', 'PH101'],
  },
  {
    keywords: ['ece', 'digital', 'electronics', 'morris mano', 'microprocessor', 'vlsi', 'signals'],
    courseCode: 'EC301',
    expandedTerms: ['Digital Electronics', 'EC301'],
    defaultAuthor: 'M. Morris Mano',
  },
];

const CONDITION_DISCOUNT_RATIO: Record<string, number> = {
  new: 0.72,
  like_new: 0.62,
  good: 0.5,
  fair: 0.38,
};

const toTitleCase = (raw: string): string =>
  raw
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (/^[A-Z]{2,}\d*$/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');

const cleanFilenameOrRawHint = (hint: string): string =>
  hint
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b(?:img|dsc|pxl|whatsapp|image|photo|scan|compressed)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const extractIsbn = (text: string): string => {
  const match = text.replace(/[-\s]/g, '').match(/(?:97[89]\d{10}|\d{9}[\dX])/i);
  return match ? match[0].toUpperCase() : '';
};

const extractEdition = (text: string): string => {
  const match = text.match(/(\d+(?:st|nd|rd|th)?\s*ed(?:ition)?)/i);
  return match ? toTitleCase(match[1].replace(/\bed\b/i, 'Edition')) : '';
};

const extractCourseCode = (text: string): string => {
  const match = text.match(/\b([A-Za-z]{2,4}[-\s]?\d{3})\b/);
  if (match) return match[1].toUpperCase().replace(/[\s-]+/, '');
  return '';
};

const findMatchingHeuristic = (text: string): SubjectHeuristic | undefined => {
  const lower = text.toLowerCase();
  return SUBJECT_HEURISTICS.find((h) => h.keywords.some((kw) => lower.includes(kw)));
};

export const runDeterministicListingAssist = (input: ListingAssistInput) => {
  const combinedSource = [input.rawTitle, input.ocrText, cleanFilenameOrRawHint(input.filenameHint || '')]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  const isbn = input.isbn?.replace(/[^0-9Xx]/g, '') || extractIsbn(combinedSource);
  const edition = extractEdition(combinedSource);
  const heuristic = findMatchingHeuristic(combinedSource);
  const explicitCourseCode = extractCourseCode(combinedSource);
  const courseCode = explicitCourseCode || heuristic?.courseCode || '';

  const baseClean = cleanFilenameOrRawHint(
    input.rawTitle || input.ocrText || input.filenameHint || ''
  );
  const suggestedTitle =
    baseClean.length >= 3
      ? toTitleCase(baseClean.slice(0, 120))
      : heuristic
      ? `${heuristic.expandedTerms[0]} Textbook`
      : '';

  const suggestedAuthor = heuristic?.defaultAuthor || '';
  const conditionRatio = CONDITION_DISCOUNT_RATIO[input.condition || 'good'] ?? 0.5;
  const suggestedPriceInr =
    typeof input.mrp === 'number' && input.mrp > 0
      ? Math.max(0, Math.round((input.mrp * conditionRatio) / 10) * 10)
      : null;

  const descriptionParts = [
    suggestedTitle ? `${suggestedTitle} for campus semester coursework.` : 'Campus textbook in usable student condition.',
    edition ? `Edition: ${edition}.` : null,
    courseCode ? `Relevant for course ${courseCode}.` : null,
    'Available for verified on-campus handover.',
  ].filter(Boolean);

  return {
    title: suggestedTitle,
    author: suggestedAuthor,
    courseCode,
    edition,
    isbn,
    suggestedDescription: descriptionParts.join(' '),
    suggestedPriceInr,
    confidenceNote:
      'Generated locally using deterministic campus ISBN/course heuristics. Please review and confirm every field before publishing.',
  };
};

export const runDeterministicSearchAssist = (input: SearchAssistInput) => {
  const lower = input.query.toLowerCase();
  const matched = SUBJECT_HEURISTICS.filter((h) => h.keywords.some((kw) => lower.includes(kw)));

  const tokens = input.query
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const normalizedKeywords = Array.from(
    new Set([
      ...tokens,
      ...matched.flatMap((m) => m.expandedTerms),
    ])
  ).slice(0, 6);

  const explicitCode = extractCourseCode(input.query);
  const inferredCourseCodes = Array.from(
    new Set([...(explicitCode ? [explicitCode] : []), ...matched.map((m) => m.courseCode)])
  ).slice(0, 4);

  return {
    normalizedKeywords,
    inferredCourseCodes,
    clarificationHint:
      inferredCourseCodes.length > 0
        ? `Try searching by subject terms (${normalizedKeywords.slice(0, 3).join(', ')}) or course code (${inferredCourseCodes.join(', ')}).`
        : 'Use specific subject keywords, book title words, or course codes like CS301 or MA101.',
  };
};

export const runDeterministicMentorAssist = (input: MentorMatchAssistInput) => {
  const lower = input.goalText.toLowerCase();
  const categories: string[] = [];

  if (/dsa|react|python|java|coding|project|git|system design|web|ml/.test(lower)) {
    categories.push('technical skills');
  }
  if (/placement|resume|interview|internship|job|cgpa|career/.test(lower)) {
    categories.push('career prep');
  }
  if (/exam|backlog|syllabus|assignment|notes|math|physics|study|semester/.test(lower)) {
    categories.push('academic guidance');
  }
  if (categories.length === 0) {
    categories.push('academic guidance');
  }

  const matched = SUBJECT_HEURISTICS.filter((h) => h.keywords.some((kw) => lower.includes(kw)));
  const suggestedSubjects = Array.from(
    new Set(matched.flatMap((m) => [m.courseCode, m.expandedTerms[0]]))
  ).slice(0, 4);

  return {
    suggestedCategories: categories,
    suggestedSubjects,
    sessionPromptDraft: `Goal: ${input.goalText.slice(0, 140)} — looking for structured senior guidance on key topics and practice strategy.`,
  };
};

