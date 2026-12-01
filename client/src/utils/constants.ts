export const CAMPUSES = [
  'JECRC University',
  'JECRC Foundation',
  'JECRC UDML',
] as const;

export type Campus = (typeof CAMPUSES)[number];

export const COURSE_BRANCHES = [
  { code: 'CS', name: 'Computer Science & Engineering' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'AI', name: 'Artificial Intelligence & Data Science' },
  { code: 'ECE', name: 'Electronics & Communication' },
  { code: 'EE', name: 'Electrical Engineering' },
  { code: 'ME', name: 'Mechanical Engineering' },
  { code: 'CE', name: 'Civil Engineering' },
  { code: 'BBA', name: 'Management / BBA' },
  { code: 'BCA', name: 'Computer Applications / BCA' },
  { code: 'OTHER', name: 'Other Courses' },
] as const;
