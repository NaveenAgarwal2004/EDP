import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { initGA, trackPageView } from '@/lib/analytics';
import { HomePage } from '@/pages/HomePage';
import { ListingsPage } from '@/pages/ListingsPage';
import { ListingDetailPage } from '@/pages/ListingDetailPage';
import { AddListingPage } from '@/pages/AddListingPage';
import { EditListingPage } from '@/pages/EditListingPage';
import { DemandBoardPage } from '@/pages/DemandBoardPage';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { OtpVerifyPage } from '@/pages/OtpVerifyPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { AdminPage } from '@/pages/AdminPage';
import { MentorsPage } from '@/pages/MentorsPage';
import { MentorApplyPage } from '@/pages/MentorApplyPage';
import { MentorDetailPage } from '@/pages/MentorDetailPage';
import { ResourcesPage } from '@/pages/ResourcesPage';
import { ResourceDetailPage } from '@/pages/ResourceDetailPage';
import { CampusGuidePage } from '@/pages/CampusGuidePage';
import { CampusGuideDetailPage } from '@/pages/CampusGuideDetailPage';
import { ModuleComingSoonPage } from '@/pages/ModuleComingSoonPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProtectedRoute, VerifiedRoute, AdminRoute } from '@/components/common/ProtectedRoute';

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
        <Route path="/campus-plus" element={<ModuleComingSoonPage moduleId="campus-plus" />} />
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
    </BrowserRouter>
  );
};
