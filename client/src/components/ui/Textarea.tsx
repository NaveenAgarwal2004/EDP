import React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, id, className = '', rows = 3, ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={textareaId} className="block text-xs font-semibold text-slate-700">
            {label}
          </label>
        )}

        <div className="relative rounded-lg shadow-xs">
          <textarea
            ref={ref}
            id={textareaId}
            rows={rows}
            className={`w-full rounded-lg text-sm bg-white border transition-colors focus:outline-none focus:ring-2 resize-y ${
              error
                ? 'border-red-300 focus:border-red-500 focus:ring-red-200 text-red-900'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100 text-slate-900'
            } p-3 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-500 ${className}`}
            {...props}
          />
        </div>

        {error && <p className="text-xs font-medium text-red-600 mt-1">{error}</p>}
        {!error && helperText && <p className="text-xs text-slate-500 mt-1">{helperText}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
