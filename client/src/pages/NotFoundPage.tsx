import React from 'react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { BookX, ArrowLeft, Search, Bookmark, Home } from 'lucide-react';
import { Button } from '@/components/ui';

export const NotFoundPage: React.FC = () => {
  return (
    <PageWrapper>
      <MetaTags title="Page Not Found" />
      <div className="max-w-xl mx-auto my-16 sm:my-24 px-4 text-center space-y-6">
        <div className="relative inline-flex items-center justify-center">
          <div className="w-20 h-20 rounded-3xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-xs">
            <BookX className="w-10 h-10 stroke-[1.75]" />
          </div>
          <span className="absolute -top-1 -right-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white shadow-xs">
            404
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Lost in the Library Stacks?
          </h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            The textbook, request, or page you were looking for doesn't exist or may have been
            removed after a successful campus exchange.
          </p>
        </div>

        {/* Helpful Shortcut Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-left">
          <Link
            to="/"
            className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-xs transition-all group"
          >
            <Home className="w-5 h-5 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-xs text-slate-900">Return Home</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Explore featured books</div>
          </Link>

          <Link
            to="/listings"
            className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-xs transition-all group"
          >
            <Search className="w-5 h-5 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-xs text-slate-900">Browse Listings</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Filter by course code</div>
          </Link>

          <Link
            to="/demands"
            className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-xs transition-all group"
          >
            <Bookmark className="w-5 h-5 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-xs text-slate-900">Demand Board</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Post what you need</div>
          </Link>
        </div>

        <div className="pt-2">
          <Link to="/">
            <Button variant="outline" size="sm" className="text-xs text-slate-600">
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              Back to CampusBookExchange
            </Button>
          </Link>
        </div>
      </div>
    </PageWrapper>
  );
};
