import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Clock,
  GraduationCap,
  FileText,
  Compass,
  Sparkles,
} from 'lucide-react';

export type EcosystemModuleId =
  | 'marketplace'
  | 'demands'
  | 'mentorship'
  | 'resources'
  | 'campus-guide'
  | 'campus-plus';

export interface EcosystemModule {
  id: EcosystemModuleId;
  label: string;
  shortLabel: string;
  path: string;
  status: 'active' | 'coming_soon';
  plannedPhase?: string;
  summary: string;
  plannedHighlights: readonly string[];
  icon: LucideIcon;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const ECOSYSTEM_MODULES: readonly EcosystemModule[] = [
  {
    id: 'marketplace',
    label: 'Marketplace',
    shortLabel: 'Marketplace',
    path: '/listings',
    status: 'active',
    summary:
      'Buy, sell, or rent course textbooks directly with verified students on your campus.',
    plannedHighlights: [
      'ISBN auto-fill & real condition photos',
      'Course code, semester, and condition filters',
      'Campus-isolated listings & verified contact flow',
    ],
    icon: BookOpen,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    accentBorder: 'border-indigo-100',
  },
  {
    id: 'demands',
    label: 'Demand Board',
    shortLabel: 'Demands',
    path: '/demands',
    status: 'active',
    summary:
      'Post semester book requests so seniors or batchmates with spare copies can reach out.',
    plannedHighlights: [
      'Course-code & branch filtering',
      'Campus-isolated request feed with privacy-safe contact rules',
      'Direct status tracking from open to fulfilled',
    ],
    icon: Clock,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    accentBorder: 'border-amber-100',
  },
  {
    id: 'mentorship',
    label: 'Mentorship',
    shortLabel: 'Mentorship',
    path: '/mentors',
    status: 'coming_soon',
    plannedPhase: 'Phase 4',
    summary:
      'Connect with approved seniors for subject strategy, projects, exam prep, and campus guidance.',
    plannedHighlights: [
      'Admin-approved senior mentor profiles & availability slots',
      'Atomic 1-to-1 session booking & completion workflow',
      'Verified post-session reviews & safety reporting',
    ],
    icon: GraduationCap,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-100',
  },
  {
    id: 'resources',
    label: 'Resources',
    shortLabel: 'Resources',
    path: '/resources',
    status: 'coming_soon',
    plannedPhase: 'Phase 5',
    summary:
      'Curated notes, study guides, practice sets, and roadmaps shared ethically by verified seniors.',
    plannedHighlights: [
      'Moderated PDF & curated study-link repository',
      'Strict copyright screening & takedown workflow',
      'Course & semester filters with server-gated access',
    ],
    icon: FileText,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-100',
  },
  {
    id: 'campus-guide',
    label: 'Campus Guide',
    shortLabel: 'Guide',
    path: '/campus-guide',
    status: 'coming_soon',
    plannedPhase: 'Phase 6',
    summary:
      'University-specific orientation, labs, clubs, semester tips, and placement prep guides.',
    plannedHighlights: [
      'Campus-scoped guides & senior FAQs',
      'Clear distinction between Student Advice and Official University Policy',
      'Moderated corrections & helpfulness voting',
    ],
    icon: Compass,
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    accentBorder: 'border-violet-100',
  },
  {
    id: 'campus-plus',
    label: 'Campus Plus',
    shortLabel: 'Campus Plus',
    path: '/campus-plus',
    status: 'coming_soon',
    plannedPhase: 'Phase 7',
    summary:
      'Optional pilot membership for structured mentorship credits and curated prep packs—free core marketplace stays free.',
    plannedHighlights: [
      'Core textbook Marketplace & Demand Board remain free forever',
      'Pilot-first validation before any real payment gateway',
      'Server-enforced session credits & audited entitlements',
    ],
    icon: Sparkles,
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-100',
  },
] as const;

export const getEcosystemModuleById = (id: EcosystemModuleId): EcosystemModule => {
  const found = ECOSYSTEM_MODULES.find((mod) => mod.id === id);
  return found ?? ECOSYSTEM_MODULES[0];
};

