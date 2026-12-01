import React from 'react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { CreateListingForm } from '@/features/listings/components/CreateListingForm';
import { Sparkles, ShieldCheck } from 'lucide-react';

export const AddListingPage: React.FC = () => {
  return (
    <PageWrapper>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-8">
          {/* Header */}
          <div className="space-y-2 border-b border-slate-100 pb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Campus Book Exchange</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Post a Textbook
            </h1>
            <p className="text-sm text-slate-500">
              Sell or rent your textbook to batchmates. Auto-fill details with ISBN, upload photos, and connect via WhatsApp.
            </p>
          </div>

          {/* Form */}
          <CreateListingForm />

          {/* Trust info */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Listings are campus-scoped to verified students only</span>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
