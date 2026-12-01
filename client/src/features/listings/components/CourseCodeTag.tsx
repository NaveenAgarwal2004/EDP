import React from 'react';

interface CourseCodeTagProps {
  courseCode?: string;
  semester?: string;
  className?: string;
}

export const CourseCodeTag: React.FC<CourseCodeTagProps> = ({
  courseCode,
  semester,
  className = '',
}) => {
  if (!courseCode && !semester) return null;

  const text = [courseCode?.toUpperCase(), semester].filter(Boolean).join(' · ');

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 ${className}`}
    >
      {text}
    </span>
  );
};
