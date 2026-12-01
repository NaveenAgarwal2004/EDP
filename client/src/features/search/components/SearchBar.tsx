import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Loader2 } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onSearch: (query: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
  debounceMs?: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onSearch,
  placeholder = 'Search by title, author, course code (e.g., CS301), or ISBN...',
  autoFocus = false,
  className = '',
  debounceMs = 500,
}) => {
  const [query, setQuery] = useState(value);
  const [prevPropValue, setPrevPropValue] = useState(value);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const isFirstRender = useRef(true);

  // Sync during render when parent resets/changes value externally
  if (value !== prevPropValue) {
    setPrevPropValue(value);
    setQuery(value);
    setIsDebouncing(false);
  }

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (query === value) {
      return;
    }

    const startTimer = setTimeout(() => setIsDebouncing(true), 0);
    const handler = setTimeout(() => {
      setIsDebouncing(false);
      onSearch(query.trim());
    }, debounceMs);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(handler);
    };
  }, [query, debounceMs, onSearch, value]);

  const handleClear = () => {
    setQuery('');
    setIsDebouncing(false);
    onSearch('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      handleClear();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      setIsDebouncing(false);
      onSearch(query.trim());
    }
  };

  return (
    <div className={`relative flex items-center w-full ${className}`}>
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center justify-center">
        {isDebouncing ? (
          <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
        ) : (
          <Search className="w-4 h-4 text-slate-400" />
        )}
      </div>

      <input
        id="campus-search-input"
        name="q"
        type="text"
        aria-label={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full text-sm pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-slate-900 placeholder-slate-400 transition-all shadow-xs"
      />

      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
