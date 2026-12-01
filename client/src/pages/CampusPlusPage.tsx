import React from 'react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Badge, Button } from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { useMembershipPlans, useMyMembership } from '@/features/subscriptions';
import { CheckCircle2, Clock, ShieldCheck, Sparkles } from 'lucide-react';

export const CampusPlusPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const plansQuery = useMembershipPlans();
  const myMembershipQuery = useMyMembership(isAuthenticated);

  const plans = plansQuery.data?.data || [];
  const summary = myMembershipQuery.data?.data;

  return (
    <PageWrapper>
      <MetaTags
        title="Campus Plus — Pilot Membership"
        description="Compare Campus Free (always free) vs Campus Plus pilot entitlements and review session credits."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Pilot Hero */}
        <div className="bg-gradient-to-r from-rose-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 sm:p-10 text-white shadow-lg space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span>Controlled Pilot Program · Zero Payments Collected Online</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Campus Free vs. Campus Plus (Pilot)
          </h1>
          <p className="text-indigo-100 text-xs sm:text-sm max-w-2xl leading-relaxed">
            Core textbook exchange, Demand Board, rentals, mentor discovery, basic study resources,
            and general Campus Guide remain <strong>100% free</strong>. Campus Plus is an optional,
            admin-granted pilot testing limited session credits and curated resource access before
            any payment rollout.
          </p>
        </div>

        {/* Signed-in User Live Entitlement & Credit Ledger */}
        {isAuthenticated && (
          <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">Your Pilot Membership Status</h2>
                  {summary?.hasActivePlus ? (
                    <Badge variant="success">Active Campus Plus Pilot</Badge>
                  ) : (
                    <Badge variant="neutral">Campus Free Tier</Badge>
                  )}
                </div>
                {summary?.activeMembership ? (
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-600" />
                    Valid until{' '}
                    <strong>
                      {new Date(summary.activeMembership.expiresAt).toLocaleDateString('en-IN')}
                    </strong>{' '}
                    · Grant reason: {summary.activeMembership.grantReason}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    All core marketplace, rentals, and free mentorship features are active on your
                    account. Pilot Plus access is granted solely by campus administrators during
                    pilot testing.
                  </p>
                )}
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-center">
                <div className="text-[11px] font-semibold text-indigo-700 uppercase">
                  Session Credits Left
                </div>
                <div className="text-2xl font-black text-indigo-600">
                  {summary?.creditsRemaining ?? 0}
                </div>
              </div>
            </div>

            {summary && summary.ledger.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Auditable Credit Ledger
                </h3>
                <div className="space-y-2">
                  {summary.ledger.map((entry) => (
                    <div
                      key={entry._id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 capitalize">
                          {entry.entryType.replace(/_/g, ' ')}
                        </span>
                        <p className="text-slate-500">{entry.note}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`font-bold ${
                            entry.delta >= 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {entry.delta > 0 ? `+${entry.delta}` : entry.delta}
                        </span>
                        <div className="text-[11px] text-slate-400">
                          Balance: {entry.balanceAfter}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Plan Comparison Cards */}
        {plansQuery.isError ? (
          <ErrorMessage
            message="Could not load Campus Plus plan details."
            onRetry={() => plansQuery.refetch()}
          />
        ) : plansQuery.isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-72 bg-white border border-slate-200 rounded-3xl animate-pulse" />
            <div className="h-72 bg-white border border-slate-200 rounded-3xl animate-pulse" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {plans.map((plan) => {
              const isPlus = plan.code === 'campus_plus';
              return (
                <div
                  key={plan._id}
                  className={`bg-white rounded-3xl p-6 sm:p-8 shadow-sm border flex flex-col justify-between gap-6 ${
                    isPlus ? 'border-indigo-300 ring-1 ring-indigo-100' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xl font-black text-slate-900">{plan.name}</h2>
                      {isPlus ? (
                        <Badge variant="warning">Pilot · No Charge</Badge>
                      ) : (
                        <Badge variant="success">Always Free</Badge>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-indigo-600">
                        ₹{plan.illustrativeMonthlyInr}
                      </span>
                      <span className="text-xs text-slate-500">
                        {isPlus ? '/month (illustrative hypothesis only)' : '/forever'}
                      </span>
                    </div>

                    <ul className="space-y-2.5 pt-2">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    {isPlus ? (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                        <span>
                          <strong>Pilot Notice:</strong> Online payment collection is intentionally
                          disabled during pilot validation. Time-limited access is granted by campus
                          administrators with server-side expiry.
                        </span>
                      </div>
                    ) : (
                      <Link to="/listings">
                        <Button variant="primary" className="w-full">
                          Explore Free Marketplace
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

