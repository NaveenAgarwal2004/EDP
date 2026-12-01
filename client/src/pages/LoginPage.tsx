import React from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { BookOpen, ShieldCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  return (
    <PageWrapper>
      <MetaTags title="Sign In" description="Sign in to your verified campus book exchange account." />
      <div className="max-w-md mx-auto my-12 sm:my-20 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-sm">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome Back</h1>
            <p className="text-sm text-slate-500">Sign in to your campus textbook account</p>
          </div>

          <LoginForm />

          <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Secure peer-to-peer campus verification</span>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
