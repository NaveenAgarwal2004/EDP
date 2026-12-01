import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { initGA, trackPageView } from '@/lib/analytics';
import { HomePage } from '@/pages/HomePage';
import { ListingsPage } from '@/pages/ListingsPage';
import { ListingDetailPage } from '@/pages/ListingDetailPage';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { OtpVerifyPage } from '@/pages/OtpVerifyPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProtectedRoute, VerifiedRoute, AdminRoute } from '@/components/common/ProtectedRoute';
import { Spinner } from '@/components/ui/Spinner';

const AddListingPage = lazy(() =>
  import('@/pages/AddListingPage').then((m) => ({ default: m.AddListingPage }))
);
const EditListingPage = lazy(() =>
  import('@/pages/EditListingPage').then((m) => ({ default: m.EditListingPage }))
);
const DemandBoardPage = lazy(() =>
  import('@/pages/DemandBoardPage').then((m) => ({ default: m.DemandBoardPage }))
);
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const AdminPage = lazy(() =>
  import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const MentorsPage = lazy(() =>
  import('@/pages/MentorsPage').then((m) => ({ default: m.MentorsPage }))
);
const MentorApplyPage = lazy(() =>
  import('@/pages/MentorApplyPage').then((m) => ({ default: m.MentorApplyPage }))
);
const MentorDetailPage = lazy(() =>
  import('@/pages/MentorDetailPage').then((m) => ({ default: m.MentorDetailPage }))
);
const ResourcesPage = lazy(() =>
  import('@/pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage }))
);
const ResourceDetailPage = lazy(() =>
  import('@/pages/ResourceDetailPage').then((m) => ({ default: m.ResourceDetailPage }))
);
const CampusGuidePage = lazy(() =>
  import('@/pages/CampusGuidePage').then((m) => ({ default: m.CampusGuidePage }))
);
const CampusGuideDetailPage = lazy(() =>
  import('@/pages/CampusGuideDetailPage').then((m) => ({ default: m.CampusGuideDetailPage }))
);
const CampusPlusPage = lazy(() =>
  import('@/pages/CampusPlusPage').then((m) => ({ default: m.CampusPlusPage }))
);

const RouteTracker: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    initGA();
  }, []);

  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);

  return null;
};

export const Router: React.FC = () => {
  return (
    <BrowserRouter>
      <RouteTracker />
      <Suspense
        fallback={
          <div className="min-h-screen flex flex-col items-center justify-center bg-bg text-slate-500 gap-2">
            <Spinner size="lg" />
            <span className="text-xs font-medium">Loading campus module...</span>
          </div>
        }
      >
        <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/listings" element={<ListingsPage />} />
        <Route path="/listings/:id" element={<ListingDetailPage />} />
        <Route path="/demands" element={<DemandBoardPage />} />
        <Route path="/mentors" element={<MentorsPage />} />
        <Route
          path="/mentors/apply"
          element={
            <VerifiedRoute>
              <MentorApplyPage />
            </VerifiedRoute>
          }
        />
        <Route path="/mentors/:id" element={<MentorDetailPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/resources/:id" element={<ResourceDetailPage />} />
        <Route path="/campus-guide" element={<CampusGuidePage />} />
        <Route path="/campus-guide/:id" element={<CampusGuideDetailPage />} />
        <Route path="/campus-plus" element={<CampusPlusPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/verify-otp" element={<OtpVerifyPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Verified Only Routes (Must be logged in & campus email verified) */}
        <Route
          path="/add-listing"
          element={
            <VerifiedRoute>
              <AddListingPage />
            </VerifiedRoute>
          }
        />
        <Route
          path="/listings/:id/edit"
          element={
            <VerifiedRoute>
              <EditListingPage />
            </VerifiedRoute>
          }
        />

        {/* Authenticated Routes (Must be logged in) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          }
        />

        {/* Catch-all 404 */}
        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
