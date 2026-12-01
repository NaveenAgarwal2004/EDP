import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { listingsApi } from '@/features/listings/services/listingsApi';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { Button, Badge } from '@/components/ui';
import { CourseCodeTag } from '@/features/listings/components/CourseCodeTag';
import { WhatsAppShareButton } from '@/features/listings/components/WhatsAppShareButton';
import { ListingStatusBadge } from '@/features/listings/components/ListingStatusBadge';
import { ContactSellerModal } from '@/features/listings/components/ContactSellerModal';
import { ReportListingModal } from '@/features/admin/components/ReportListingModal';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { ShareButton } from '@/components/common/ShareButton';
import {
  BookOpen,
  MapPin,
  Calendar,
  Eye,
  IndianRupee,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  Trash2,
  RotateCcw,
  Flag,
} from 'lucide-react';

export const ListingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getListingById(id as string),
    enabled: !!id,
  });

  const markSoldMutation = useMutation({
    mutationFn: () => listingsApi.markStatus(id as string, 'sold'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => listingsApi.deleteListing(id as string),
    onSuccess: () => {
      navigate('/listings');
    },
  });

  const renewMutation = useMutation({
    mutationFn: () => listingsApi.renewListing(id as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
    },
  });

  if (isLoading) {
    return (
      <PageWrapper>
        <div className="py-12">
          <LoadingSkeleton type="detail" />
        </div>
      </PageWrapper>
    );
  }

  const listing = data?.data;

  if (error || !listing) {
    return (
      <PageWrapper>
        <div className="max-w-md mx-auto my-20 p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-4 shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Book Not Found</h2>
          <p className="text-xs text-slate-500">
            This textbook listing might have been sold or removed by the student owner.
          </p>
          <Link to="/listings">
            <Button variant="primary">Browse Other Books</Button>
          </Link>
        </div>
      </PageWrapper>
    );
  }

  const images = listing.images && listing.images.length > 0 ? listing.images : [];
  const currentPhoto = images[activePhotoIndex] || null;
  const isOwner = user && listing.lister && (user.id === listing.lister.id || user.id === (listing.lister as unknown as { _id: string })._id);

  const conditionVariantMap = {
    New: 'info' as const,
    Good: 'primary' as const,
    Acceptable: 'warning' as const,
  };

  const canonicalUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <PageWrapper>
      {/* Dynamic Open Graph and Meta Tags per RULES and ARCHITECTURE */}
      <Helmet>
        <title>{`${listing.title} by ${listing.author} — ₹${listing.price} | CampusBookExchange`}</title>
        <meta
          name="description"
          content={`Buy or rent "${listing.title}" for ₹${listing.price} from a verified student at ${listing.campus}. Condition: ${listing.condition}.`}
        />
        <meta property="og:title" content={`${listing.title} — ₹${listing.price}`} />
        <meta
          property="og:description"
          content={`Available on ${listing.campus}. Exchange course books directly on campus!`}
        />
        {currentPhoto && <meta property="og:image" content={currentPhoto} />}
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6">
          <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/listings" className="hover:text-indigo-600 transition-colors">Listings</Link>
          <span>/</span>
          <span className="text-slate-600 font-medium truncate max-w-xs">{listing.title}</span>
        </nav>

        {/* Main Product Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          {/* Left Column: Photo Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 flex items-center justify-center shadow-inner">
              {currentPhoto ? (
                <img
                  src={currentPhoto}
                  alt={listing.title}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-indigo-300">
                  <BookOpen className="w-16 h-16 stroke-[1.5]" />
                  <span className="text-xs text-slate-400 mt-2 font-medium">No photo provided</span>
                </div>
              )}

              {/* Status Ribbon if Sold or Booked */}
              {listing.status === 'sold' && (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
                  <span className="px-5 py-2 rounded-xl bg-red-600 text-white font-bold text-sm tracking-wide uppercase shadow-lg">
                    Book Sold
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail selector (if multi-photo) */}
            {images.length > 1 && (
              <div className="flex items-center gap-3">
                {images.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      activePhotoIndex === idx
                        ? 'border-indigo-600 ring-2 ring-indigo-100 shadow-sm'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Listing Details & Actions */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2">
                <ListingStatusBadge status={listing.status} />
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    listing.type === 'rent'
                      ? 'bg-sky-100 text-sky-700 border border-sky-200'
                      : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                  }`}
                >
                  {listing.type === 'rent' ? 'For Rent (Semester)' : 'For Sale'}
                </span>
                <Badge variant={conditionVariantMap[listing.condition] || 'neutral'}>
                  Condition: {listing.condition}
                </Badge>
                {listing.courseCode && (
                  <CourseCodeTag courseCode={listing.courseCode} semester={listing.semester} />
                )}
              </div>

              {/* Title & Author */}
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  {listing.title}
                </h1>
                <p className="text-base text-slate-600">by <span className="font-semibold text-slate-800">{listing.author}</span></p>
              </div>

              {/* Price Banner */}
              <div className="flex items-baseline gap-2 py-3 px-4 rounded-xl bg-indigo-50/70 border border-indigo-100">
                <div className="flex items-center text-3xl font-extrabold text-indigo-600">
                  <IndianRupee className="w-6 h-6 stroke-[2.5]" />
                  <span>{listing.price.toLocaleString('en-IN')}</span>
                </div>
                {listing.type === 'rent' && (
                  <span className="text-xs text-indigo-700 font-medium">per semester rental</span>
                )}
              </div>

              {/* Detailed Specs Grid */}
              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Campus</span>
                  <span className="font-semibold text-slate-800">{listing.campus}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Meetup Spot</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {listing.location}
                  </span>
                </div>
                {listing.isbn && (
                  <div>
                    <span className="text-slate-400 block font-medium">ISBN</span>
                    <span className="font-mono text-slate-800">{listing.isbn}</span>
                  </div>
                )}
                {listing.edition && (
                  <div>
                    <span className="text-slate-400 block font-medium">Edition</span>
                    <span className="font-semibold text-slate-800">{listing.edition}</span>
                  </div>
                )}
              </div>

              {/* Meta stats row */}
              <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Posted {new Date(listing.createdAt).toLocaleDateString()}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{listing.viewCount} views</span>
                </span>
              </div>
            </div>

            {/* Actions Section */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              {isOwner ? (
                // Owner Controls
                <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                    Your Listing Controls
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {listing.status === 'active' && (
                      <Button
                        variant="primary"
                        size="sm"
                        isLoading={markSoldMutation.isPending}
                        onClick={() => markSoldMutation.mutate()}
                        leftIcon={<CheckCircle2 className="w-4 h-4" />}
                      >
                        Mark as Sold
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      isLoading={renewMutation.isPending}
                      onClick={() => renewMutation.mutate()}
                      leftIcon={<RotateCcw className="w-4 h-4" />}
                    >
                      Renew (+60 days)
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={deleteMutation.isPending}
                      onClick={() => {
                        if (confirm('Are you sure you want to remove this listing?')) {
                          deleteMutation.mutate();
                        }
                      }}
                      leftIcon={<Trash2 className="w-4 h-4" />}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ) : (
                // Buyer Action Buttons
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="primary"
                    disabled={listing.status === 'sold'}
                    onClick={() => setIsContactModalOpen(true)}
                    className="flex-1 py-3 text-sm font-bold shadow-md"
                    leftIcon={<MessageCircle className="w-4 h-4" />}
                  >
                    {listing.status === 'sold' ? 'Book Already Sold' : 'Contact Seller (WhatsApp / Call)'}
                  </Button>
                  <WhatsAppShareButton
                    title={listing.title}
                    price={listing.price}
                    url={canonicalUrl}
                    listingId={listing.id || listing._id || id || ''}
                  />
                  <ShareButton
                    title={`${listing.title} — ₹${listing.price} on CampusBookExchange`}
                    url={canonicalUrl}
                  />
                </div>
              )}

              {/* Report button */}
              {!isOwner && (
                <div className="pt-2 text-right">
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(true)}
                    className="text-xs text-slate-400 hover:text-red-600 inline-flex items-center gap-1 transition-colors"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report this listing</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contact Seller Modal */}
      <ContactSellerModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        listing={listing}
      />

      {/* Report Listing Modal */}
      <ReportListingModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        listingId={listing.id || listing._id || id || ''}
        listingTitle={listing.title}
      />
    </PageWrapper>
  );
};
