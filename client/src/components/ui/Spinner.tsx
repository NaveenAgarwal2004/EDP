import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  light?: boolean;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '', light = false }) => {
  const sizeMap = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
  };

  const colorClasses = light
    ? 'border-white/30 border-t-white'
    : 'border-indigo-200 border-t-indigo-600';

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`inline-block rounded-full animate-spin ${sizeMap[size]} ${colorClasses} ${className}`}
    />
  );
};
