import React from 'react';
import { buildWhatsAppShareLink } from '@/utils/buildWhatsAppLink';
import { Share2 } from 'lucide-react';
import { trackShareClick } from '@/lib/analytics';

interface WhatsAppShareButtonProps {
  title: string;
  price: number;
  url?: string;
  className?: string;
  listingId?: string;
}

export const WhatsAppShareButton: React.FC<WhatsAppShareButtonProps> = ({
  title,
  price,
  url,
  className = '',
  listingId = '',
}) => {
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const link = buildWhatsAppShareLink(title, price, shareUrl);

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        if (listingId) trackShareClick(listingId);
      }}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#25D366] hover:bg-[#1da851] shadow-sm transition-colors duration-150 select-none ${className}`}
    >
      <Share2 className="w-4 h-4" />
      <span>Share on WhatsApp</span>
    </a>
  );
};
