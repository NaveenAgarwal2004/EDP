import React from 'react';
import { Modal, Button } from '@/components/ui';
import type { Listing } from '@/types/listing.types';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { buildWhatsAppContactLink } from '@/utils/buildWhatsAppLink';
import { MessageCircle, Phone, Mail, ShieldCheck, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { listingsApi } from '@/features/listings/services/listingsApi';
import { trackContactClick } from '@/lib/analytics';

interface ContactSellerModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing;
}

export const ContactSellerModal: React.FC<ContactSellerModalProps> = ({
  isOpen,
  onClose,
  listing,
}) => {
  const { user, isAuthenticated } = useAuth();

  if (!isOpen) return null;

  const seller = listing.lister;
  const sellerPhone = seller?.phone;
  const sellerEmail = seller?.email;
  const listingId = listing.id || listing._id || '';

  const whatsappUrl = sellerPhone
    ? buildWhatsAppContactLink(sellerPhone, listing.title, user?.name)
    : null;

  const handleContactAction = () => {
    if (listingId) {
      listingsApi.notifyContact(listingId).catch(() => {});
      trackContactClick(listingId, listing.title);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Connect with Seller" maxWidth="md">
      {!isAuthenticated ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">Campus Verification Required</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              To protect student safety and contact numbers, you must be signed in with a verified college email address.
            </p>
          </div>
          <div className="flex gap-2 justify-center pt-2">
            <Link to="/login">
              <Button variant="primary">Sign In to Contact</Button>
            </Link>
            <Link to="/signup">
              <Button variant="secondary">Create Account</Button>
            </Link>
          </div>
        </div>
      ) : !user?.isEmailVerified ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">Verify Your Email</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Please verify your college email address with the 6-digit code sent during signup to view student contact numbers.
            </p>
          </div>
          <Link to="/verify-otp" state={{ email: user?.email }}>
            <Button variant="primary">Enter Verification Code</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Seller Card */}
          <div className="flex items-center gap-3.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="w-11 h-11 rounded-full bg-indigo-600 text-white font-bold text-base flex items-center justify-center shadow-sm shrink-0">
              {seller?.name ? seller.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-slate-900 text-sm truncate">{seller?.name || 'Fellow Student'}</h4>
              <p className="text-xs text-slate-500 truncate">{seller?.campus || 'Verified Student'}</p>
            </div>
          </div>

          {/* Book Info Summary */}
          <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Book:</span>
              <span className="font-semibold text-slate-900 truncate max-w-[200px]">{listing.title}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Agreed Price:</span>
              <span className="font-bold text-indigo-600">₹{listing.price}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Meetup Spot:</span>
              <span className="font-medium text-slate-700 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                {listing.location}
              </span>
            </div>
          </div>

          {/* Contact Action Buttons */}
          <div className="space-y-2.5">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleContactAction}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#1da851] text-white font-semibold text-sm shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            )}

            {sellerPhone && (
              <a
                href={`tel:${sellerPhone}`}
                onClick={handleContactAction}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-colors"
              >
                <Phone className="w-4 h-4 text-slate-600" />
                <span>Call ({sellerPhone})</span>
              </a>
            )}

            {sellerEmail && (
              <a
                href={`mailto:${sellerEmail}?subject=${encodeURIComponent(`CampusBookExchange: ${listing.title}`)}`}
                onClick={handleContactAction}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-colors"
              >
                <Mail className="w-4 h-4 text-slate-600" />
                <span>Email Seller ({sellerEmail})</span>
              </a>
            )}
          </div>

          {/* Safety Reminder */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-800 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Campus Safety Tip:</strong> Always meet in public, daylight spaces (library or academic corridors). Check the book condition in person before paying.
            </span>
          </div>
        </div>
      )}
    </Modal>
  );
};
