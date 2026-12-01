import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Button, Modal, Textarea } from '@/components/ui';
import {
  GuidanceTypeBadge,
  useCampusGuideDetail,
  useSavedGuides,
  useSubmitGuideFeedback,
  useToggleGuideBookmark,
} from '@/features/campus-guide';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Flag,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';

export const CampusGuideDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const detailQuery = useCampusGuideDetail(id);
  const savedQuery = useSavedGuides(isAuthenticated);
  const toggleBookmarkMutation = useToggleGuideBookmark();
  const feedbackMutation = useSubmitGuideFeedback();

  const [isCorrectionOpen, setIsCorrectionOpen] = useState(false);
  const [correctionNote, setCorrectionNote] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  if (detailQuery.isLoading) {
    return (
      <PageWrapper>
        <div className="max-w-3xl mx-auto p-8 animate-pulse">
          <div className="h-56 bg-slate-200 rounded-3xl" />
        </div>
      </PageWrapper>
    );
  }

  const article = detailQuery.data?.data;
  if (detailQuery.isError || !article) {
    return (
      <PageWrapper>
        <div className="max-w-md mx-auto my-20 p-6">
          <ErrorMessage
            title="Guide Unavailable"
            message="This guide could not be loaded or belongs to another campus."
            onRetry={() => detailQuery.refetch()}
          />
        </div>
      </PageWrapper>
    );
  }

  const isBookmarked = (savedQuery.data?.data || []).some(
    (entry) => entry.article?._id === article._id
  );

  const handleVote = async (isHelpful: boolean) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setFeedbackBanner(null);
    await feedbackMutation.mutateAsync({
      id: article._id,
      feedbackType: 'helpful_vote',
      isHelpful,
    });
    setFeedbackBanner('Thank you for rating this guide.');
  };

  const handleCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    await feedbackMutation.mutateAsync({
      id: article._id,
      feedbackType: 'correction',
      correctionNote,
    });
    setIsCorrectionOpen(false);
    setCorrectionNote('');
    setFeedbackBanner('Correction suggestion submitted for campus moderator review.');
  };

  return (
    <PageWrapper>
      <MetaTags title={`${article.title} — Campus Guide`} description={article.summary} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
        <Link
          to="/campus-guide"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Campus Guide
        </Link>

        <article className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <GuidanceTypeBadge type={article.guidanceType} />
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 capitalize">
                {article.category}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                toggleBookmarkMutation.mutate(article._id);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
                isBookmarked
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-indigo-600' : ''}`} />
              <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{article.title}</h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {article.campus} · Contributed by{' '}
              <strong>{article.author?.name || 'Verified Member'}</strong>
            </p>
          </div>

          {/* Policy vs Student Advice Explicit Distinction Callout */}
          {article.guidanceType === 'official_policy' ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <div className="font-bold">Official University Policy Reference</div>
              <p>Verified against official university documentation.</p>
              {article.policySourceUrl && (
                <a
                  href={article.policySourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold underline text-emerald-800"
                >
                  Open Official Source <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>Student Advice Notice:</strong> This entry reflects peer student experience
              and practical study advice—not an official university regulation.
            </div>
          )}

          <div className="prose prose-slate max-w-none text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {article.body}
          </div>

          {feedbackBanner && (
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-medium">
              {feedbackBanner}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 mr-1">Was this helpful?</span>
              <Button
                size="sm"
                variant="secondary"
                isLoading={feedbackMutation.isPending}
                onClick={() => handleVote(true)}
                leftIcon={<ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />}
              >
                Yes ({article.helpfulCount})
              </Button>
              <Button
                size="sm"
                variant="secondary"
                isLoading={feedbackMutation.isPending}
                onClick={() => handleVote(false)}
                leftIcon={<ThumbsDown className="w-3.5 h-3.5 text-slate-500" />}
              >
                No ({article.notHelpfulCount})
              </Button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                setIsCorrectionOpen(true);
              }}
              className="text-xs text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1 font-medium"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Suggest Factual Correction</span>
            </button>
          </div>
        </article>
      </div>

      <Modal
        isOpen={isCorrectionOpen}
        onClose={() => setIsCorrectionOpen(false)}
        title="Suggest a Campus Guide Correction"
        maxWidth="md"
      >
        <form onSubmit={handleCorrection} className="space-y-4">
          <Textarea
            label="What needs to be updated or corrected? *"
            required
            rows={3}
            value={correctionNote}
            onChange={(e) => setCorrectionNote(e.target.value)}
            placeholder="Share updated timings, broken links, or policy changes..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsCorrectionOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={feedbackMutation.isPending}>
              Submit Correction
            </Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};

