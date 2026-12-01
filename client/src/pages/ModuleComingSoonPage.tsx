import React from 'react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetaTags } from '@/components/common/MetaTags';
import { Badge, Button } from '@/components/ui';
import {
  getEcosystemModuleById,
  type EcosystemModuleId,
} from '@/utils/ecosystemModules';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';

interface ModuleComingSoonPageProps {
  moduleId: EcosystemModuleId;
}

export const ModuleComingSoonPage: React.FC<ModuleComingSoonPageProps> = ({ moduleId }) => {
  const mod = getEcosystemModuleById(moduleId);
  const Icon = mod.icon;

  return (
    <PageWrapper>
      <MetaTags
        title={`${mod.label} — Coming Soon`}
        description={`${mod.summary} Scheduled for ${mod.plannedPhase || 'upcoming V2 release'} on CampusBookExchange.`}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl ${mod.accentBg} ${mod.accentText} border ${mod.accentBorder} flex items-center justify-center shrink-0`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {mod.label}
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  CampusBookExchange V2 · Beyond books. Beyond semesters.
                </p>
              </div>
            </div>

            <Badge variant="warning" size="md" className="gap-1.5 font-bold">
              <Clock className="w-3.5 h-3.5" />
              <span>Coming Soon · {mod.plannedPhase || 'Upcoming'}</span>
            </Badge>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{mod.summary}</p>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Planned Verified Scope
            </h2>
            <ul className="space-y-2.5">
              {mod.plannedHighlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <p className="text-xs text-indigo-900 leading-relaxed">
              <strong>Build Honesty Notice:</strong> This module is currently in staged
              development and is intentionally marked <strong>Coming Soon</strong> until its full
              backend APIs, moderation controls, and automated tests are verified. No placeholder
              forms or mock bookings are shown here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to="/listings">
              <Button variant="primary" leftIcon={<BookOpen className="w-4 h-4" />}>
                Browse Live Marketplace
              </Button>
            </Link>
            <Link to="/demands">
              <Button variant="secondary">Explore Demand Board</Button>
            </Link>
            <Link to="/" className="sm:ml-auto">
              <Button variant="ghost" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

