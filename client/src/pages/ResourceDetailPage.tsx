import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Badge, Button, Modal, Select, Textarea } from '@/components/ui';
import {
  useReportResource,
  useRequestResourceAccess,
  useResourceDetail,
  useSavedResources,
  useToggleResourceBookmark,
} from '@/features/resources';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { type ResourceReportReason } from '@/types/resource.types';
import {
  ArrowLeft,
  Bookmark,
  Download,
  Flag,
  Lock,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

export const ResourceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const detailQuery = useResourceDetail(id);
  const accessMutation = useRequestResourceAccess();
  const savedQuery = useSavedResources(isAuthenticated);
  const toggleBookmarkMutation = useToggleResourceBookmark();
  const reportMutation = useReportResource();

  const [accessError, setAccessError] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ResourceReportReason>('copyright_infringement');
  const [reportDetails, setReportDetails] = useState('');
  const [reportStatusMsg, setReportStatusMsg] = useState<string | null>(null);

  if (detailQuery.isLoading) {
    return (
      <PageWrapper>
        <div className="max-w-3xl mx-auto p-8 animate-pulse space-y-4">
          <div className="h-48 bg-slate-200 rounded-3xl" />
        </div>
      </PageWrapper>
    );
  }

  const resource = detailQuery.data?.data;
  if (detailQuery.isError || !resource) {
    return (
      <PageWrapper>
        <div className="max-w-md mx-auto my-20 p-6">
          <ErrorMessage
            title="Resource Unavailable"
            message="This academic resource could not be loaded or belongs to another campus."
            onRetry={() => detailQuery.refetch()}
          />
        </div>
      </PageWrapper>
    );
  }

  const isBookmarked = (savedQuery.data?.data || []).some(
    (item) => item.resource?._id === resource._id
  );

  const handleOpenResource = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setAccessError(null);
    try {
      const res = await accessMutation.mutateAsync(resource._id);
      if (res.data?.accessPath) {
        const apiOrigin = import.meta.env.VITE_API_URL?.replace(/\/api\/v1\/?$/, '') || '';
        const target = `${apiOrigin}${res.data.accessPath}`;
        window.open(target, '_blank', 'noopener,noreferrer');
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setAccessError(err.response.data.message);
      } else {
        setAccessError('Access denied or download link could not be generated.');
      }
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportStatusMsg(null);
    try {
      await reportMutation.mutateAsync({
        id: resource._id,
        reason: reportReason,
        details: reportDetails,
      });
      setReportStatusMsg('Report submitted for copyright/content moderation.');
      setTimeout(() => {
        setIsReportOpen(false);
        setReportStatusMsg(null);
        setReportDetails('');
      }, 1200);
    } catch {
      setReportStatusMsg('Could not submit report right now.');
    }
  };

  return (
    <PageWrapper>
      <MetaTags title={`${resource.title} — Academic Resource`} description={resource.description} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
        <Link
          to="/resources"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Academic Resources
        </Link>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="info" className="capitalize">
                {resource.category}
              </Badge>
              <Badge variant="neutral">{resource.course}</Badge>
              {resource.accessLevel === 'plus' ? (
                <Badge variant="warning" className="gap-1">
                  <Lock className="w-3 h-3" />
                  Campus Plus Gated
                </Badge>
              ) : (
                <Badge variant="success">Campus Free</Badge>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                toggleBookmarkMutation.mutate(resource._id);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
                isBookmarked
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-indigo-600' : ''}`} />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{resource.title}</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {resource.subject}
              {resource.semester ? ` · ${resource.semester}` : ''} · Shared by{' '}
              <strong>{resource.uploader?.name || 'Verified Student'}</strong>
            </p>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">{resource.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block font-medium">Attribution</span>
              <span className="font-semibold text-slate-800">{resource.attribution}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Sharing Rights</span>
              <span className="font-semibold text-slate-800 capitalize">
                {resource.sharingRights.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          {accessError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{accessError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                isLoading={accessMutation.isPending}
                onClick={handleOpenResource}
                leftIcon={<Download className="w-4 h-4" />}
              >
                {resource.sourceType === 'pdf'
                  ? 'Get Protected Expiring PDF Link'
                  : 'Open Authorized External Link'}
              </Button>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Server-authorized signed access (120s expiry)
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                setIsReportOpen(true);
              }}
              className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report Copyright / Content</span>
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        title="Report Academic Resource"
        maxWidth="md"
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          {reportStatusMsg && (
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs">
              {reportStatusMsg}
            </div>
          )}
          <Select
            label="Reason *"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value as ResourceReportReason)}
            options={[
              { value: 'copyright_infringement', label: 'Copyright infringement' },
              { value: 'pirated_textbook', label: 'Pirated textbook / commercial scan' },
              { value: 'confidential_exam', label: 'Confidential exam paper' },
              { value: 'inappropriate_content', label: 'Inappropriate / misleading content' },
              { value: 'broken_or_spam', label: 'Broken link or spam' },
            ]}
          />
          <Textarea
            label="Details"
            rows={3}
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Describe the copyright or policy issue for campus moderators..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" isLoading={reportMutation.isPending}>
              Submit Takedown Report
            </Button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};

