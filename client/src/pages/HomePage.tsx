import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { SocialProofCounter } from '@/components/common/SocialProofCounter';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { EmptyState } from '@/components/common/EmptyState';
import { ListingCard, useListings } from '@/features/listings';
import { useDemands } from '@/features/demands';
import { ECOSYSTEM_MODULES } from '@/utils/ecosystemModules';
import {
  Search,
  BookOpen,
  ArrowRight,
  PlusCircle,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
} from 'lucide-react';
import { Badge, Button } from '@/components/ui';

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const {
    data: listingsData,
    isLoading: isLoadingListings,
    isError: isListingsError,
    refetch: refetchListings,
  } = useListings({
    limit: 6,
    sort: 'newest',
  });
  const { data: demandsData } = useDemands({ limit: 3 });

  const recentListings = listingsData?.data?.items || [];
  const recentDemands = demandsData?.data?.items || [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/listings?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/listings');
    }
  };

  return (
    <PageWrapper>
      <MetaTags />

      {/* ── 1. Hero Section ───────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-slate-50/50 pt-12 pb-14 sm:pt-20 sm:pb-16">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-72 h-72 bg-emerald-200/25 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-100/90 text-indigo-700 shadow-xs border border-indigo-200/50">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
              Beyond books. Beyond semesters. · Campus Verified (@jecrcu.edu.in)
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight sm:leading-none">
              Buy, Sell &amp; Rent Textbooks <br />
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-500 bg-clip-text text-transparent">
                Directly On Campus
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Skip bookstore markups and delivery delays. Exchange semester textbooks with verified
              students today—and explore the growing CampusBookExchange academic ecosystem.
            </p>

            {/* Quick Search Input */}
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto mt-6" role="search">
              <div className="relative flex items-center shadow-md hover:shadow-lg rounded-2xl bg-white border border-slate-200/90 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all">
                <Search className="w-5 h-5 text-slate-400 ml-4 shrink-0" aria-hidden="true" />
                <input
                  id="home-hero-search"
                  name="q"
                  type="search"
                  aria-label="Search textbooks by title, author, or course code"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by book title, author, course code (e.g. CS301)..."
                  className="w-full py-3.5 sm:py-4 pl-3 pr-4 text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="mr-2 min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors shadow-xs shrink-0"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Department Quick Filter Tags */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-500">Quick Filters:</span>
              <Link
                to="/listings?courseCode=CS"
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 font-medium transition-colors shadow-2xs"
              >
                CSE / IT
              </Link>
              <Link
                to="/listings?courseCode=ECE"
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 font-medium transition-colors shadow-2xs"
              >
                ECE
              </Link>
              <Link
                to="/listings?courseCode=ME"
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 font-medium transition-colors shadow-2xs"
              >
                Mechanical
              </Link>
              <Link
                to="/listings?type=rent"
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 font-medium transition-colors shadow-2xs"
              >
                Rentals Only
              </Link>
              <Link
                to="/listings?type=donate"
                className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 font-medium transition-colors shadow-2xs"
              >
                Free Donations
              </Link>
              <Link
                to="/demands"
                className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 font-medium transition-colors shadow-2xs"
              >
                Student Demands
              </Link>
            </div>

            {/* Secondary Action CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Link to="/listings">
                <Button
                  size="lg"
                  className="h-11 px-5 rounded-xl shadow-xs gap-2 font-bold text-sm bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <BookOpen className="w-4 h-4" />
                  Browse All Books
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </Button>
              </Link>
              <Link to="/add-listing">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-11 px-5 rounded-xl border-slate-300 hover:border-indigo-400 bg-white shadow-xs gap-2 font-bold text-sm text-slate-700 hover:text-indigo-600"
                >
                  <PlusCircle className="w-4 h-4 text-indigo-600" />
                  List Your Book
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Live Social Proof Counter ──────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-10">
        <SocialProofCounter />
      </section>

      {/* ── 3. Recent Active Listings ─────────────────────────────── */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              Fresh Additions
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Recently Listed on Campus
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Available textbooks from students ready to hand over today.
            </p>
          </div>

          <Link
            to="/listings"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            <span>View All Listings</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoadingListings ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-slate-100 rounded-xl border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : isListingsError ? (
          <ErrorMessage
            title="Could not load recent books"
            message="Please retry fetching active campus textbook listings."
            onRetry={() => refetchListings()}
          />
        ) : recentListings.length === 0 ? (
          <EmptyState
            title="No listings yet"
            description="Be the first verified student on your campus to list a course textbook and help a fellow student save."
            action={{ label: 'List a Book Now', href: '/add-listing' }}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {recentListings.map((listing) => (
              <ListingCard
                key={listing.id || (listing as unknown as { _id: string })._id}
                listing={listing}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── 4. CampusBookExchange V2 Ecosystem Overview ────────────── */}
      <section className="py-16 sm:py-20 bg-slate-50/70 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
              <Layers className="w-4 h-4" />
              <span>Beyond books. Beyond semesters.</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Explore the Campus Ecosystem
            </h2>
            <p className="text-slate-500 mt-2 text-sm sm:text-base">
              All six campus modules are live in V2 — from peer textbook exchange and Demand Board
              to mentorship, study resources, Campus Guide, and Campus Plus Pilot.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ECOSYSTEM_MODULES.map((mod) => {
              const Icon = mod.icon;
              const isLive = mod.status === 'active';
              return (
                <Link
                  key={mod.id}
                  to={mod.path}
                  className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-11 h-11 rounded-xl ${mod.accentBg} ${mod.accentText} border ${mod.accentBorder} flex items-center justify-center shrink-0`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      {isLive ? (
                        <Badge variant="success" size="sm" className="font-bold">
                          Live Now
                        </Badge>
                      ) : (
                        <Badge variant="warning" size="sm" className="font-bold">
                          Coming Soon · {mod.plannedPhase}
                        </Badge>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {mod.label}
                      </h3>
                      <p className="text-sm text-slate-500 leading-relaxed mt-1">{mod.summary}</p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 pt-1">
                    <span>{isLive ? 'Open module' : 'View planned scope'}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 5. How It Works (3 Steps) ─────────────────────────────── */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Simple &amp; Transparent
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              How CampusBookExchange Works
            </h2>
            <p className="text-slate-500 mt-2 text-sm sm:text-base">
              Three straightforward steps to get your semester course books without full bookstore
              retail markups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50/60 p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center font-black text-base shadow-2xs">
                01
              </div>
              <h3 className="font-bold text-lg text-slate-900">Find or List a Book</h3>
              <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
                Search course titles you need for upcoming classes, or snap a quick photo to list
                books you've already passed.
              </p>
            </div>

            <div className="bg-slate-50/60 p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center font-black text-base shadow-2xs">
                02
              </div>
              <h3 className="font-bold text-lg text-slate-900">Connect Directly</h3>
              <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
                Reach verified peers via their preferred contact channel to confirm syllabus
                edition, condition, and campus handover timing.
              </p>
            </div>

            <div className="bg-slate-50/60 p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center font-black text-base shadow-2xs">
                03
              </div>
              <h3 className="font-bold text-lg text-slate-900">Meet on Campus</h3>
              <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
                Meet at your campus library or cafeteria, inspect the book in person, settle
                directly, and pass learning forward!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Demand Board Teaser (Cold Start Breaker) ─────────────── */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div className="max-w-2xl space-y-4 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-amber-100">
              <Clock className="w-3.5 h-3.5" />
              Can't find what you need?
            </div>

            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Post on the Student Demand Board
            </h2>

            <p className="text-amber-100 text-sm sm:text-base leading-relaxed">
              If a syllabus book isn't listed yet, put out a request with your budget. Seniors and
              classmates who have it can reach out directly!
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link to="/demands">
                <Button
                  variant="white"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4 text-amber-900" />}
                  className="bg-white !text-amber-900 hover:bg-amber-50 font-bold text-sm shadow-md h-11 px-5 border-none"
                >
                  Explore Demand Board
                </Button>
              </Link>
              <Link to="/demands?action=create">
                <Button
                  variant="ghost"
                  size="lg"
                  leftIcon={<PlusCircle className="w-4 h-4 text-white" />}
                  className="bg-white/15 hover:bg-white/25 !text-white border border-white/30 font-bold text-sm shadow-xs h-11 px-5"
                >
                  Post a Book Request
                </Button>
              </Link>
            </div>
          </div>

          {recentDemands.length > 0 && (
            <div className="mt-8 pt-8 border-t border-white/20 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recentDemands.map((demand) => (
                <div
                  key={demand.id || demand._id}
                  className="bg-white/15 backdrop-blur-md rounded-xl p-3.5 text-xs text-amber-50 border border-white/20"
                >
                  <div className="font-bold text-white truncate">{demand.bookTitle}</div>
                  <div className="text-[11px] text-amber-100 mt-0.5 truncate">
                    {demand.courseCode ? `Course: ${demand.courseCode} • ` : ''}
                    {demand.maxBudget ? `Budget: ₹${demand.maxBudget}` : 'Flexible budget'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 7. Campus Safety & Trust Banner ───────────────────────── */}
      <section className="pb-16 sm:pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Campus-Exclusive Trust</h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Every member verifies inbox access with official student credentials
                (@jecrcu.edu.in). Zero strangers, zero delivery risks.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 shrink-0">
            <div className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              In-person handovers
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Direct UPI / Cash
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Zero commission
            </div>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
};
