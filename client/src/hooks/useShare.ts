import { useState, useCallback } from 'react';
import { useCopyToClipboard } from './useCopyToClipboard';

export interface ShareOptions {
  title: string;
  text?: string;
  url?: string;
}

export function useShare() {
  const [isSharing, setIsSharing] = useState<boolean>(false);
  const { isCopied, copy } = useCopyToClipboard();

  const share = useCallback(
    async (options: ShareOptions): Promise<'shared' | 'copied' | 'failed'> => {
      setIsSharing(true);
      const urlToShare = options.url || (typeof window !== 'undefined' ? window.location.href : '');

      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({
            title: options.title,
            text: options.text || options.title,
            url: urlToShare,
          });
          setIsSharing(false);
          return 'shared';
        } catch (err: unknown) {
          if ((err as Error)?.name === 'AbortError') {
            setIsSharing(false);
            return 'failed';
          }
        }
      }

      // Fallback: clipboard
      const success = await copy(urlToShare);
      setIsSharing(false);
      return success ? 'copied' : 'failed';
    },
    [copy]
  );

  return { share, isSharing, isCopied };
}

export default useShare;
