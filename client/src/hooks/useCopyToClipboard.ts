import { useState, useCallback } from 'react';

export interface UseCopyToClipboardReturn {
  copiedText: string | null;
  isCopied: boolean;
  copy: (text: string) => Promise<boolean>;
  reset: () => void;
}

export function useCopyToClipboard(resetInterval: number = 2000): UseCopyToClipboardReturn {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (!navigator?.clipboard) {
        console.warn('Clipboard not supported');
        return false;
      }

      try {
        await navigator.clipboard.writeText(text);
        setCopiedText(text);
        setIsCopied(true);

        if (resetInterval > 0) {
          setTimeout(() => {
            setIsCopied(false);
          }, resetInterval);
        }
        return true;
      } catch (error) {
        console.warn('Copy to clipboard failed:', error);
        setCopiedText(null);
        setIsCopied(false);
        return false;
      }
    },
    [resetInterval]
  );

  const reset = useCallback(() => {
    setIsCopied(false);
    setCopiedText(null);
  }, []);

  return { copiedText, isCopied, copy, reset };
}

export default useCopyToClipboard;
