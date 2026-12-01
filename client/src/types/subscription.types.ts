export interface MembershipPlan {
  _id: string;
  code: 'free' | 'campus_plus';
  name: string;
  illustrativeMonthlyInr: number;
  isIllustrativeHypothesis: boolean;
  durationDays: number;
  sessionCreditsPerCycle: number;
  curatedResourcesAccess: boolean;
  features: string[];
}

export interface UserMembership {
  _id: string;
  user: string | { _id: string; name: string; email: string; campus: string };
  campus: string;
  planCode: 'campus_plus';
  status: 'active' | 'expired' | 'revoked';
  startedAt: string;
  expiresAt: string;
  grantReason: string;
  creditsRemaining: number;
  creditsTotalGranted: number;
  revokeReason?: string;
  createdAt: string;
}

export interface CreditLedgerEntry {
  _id: string;
  delta: number;
  balanceAfter: number;
  entryType: 'pilot_grant' | 'session_deduct' | 'session_refund' | 'admin_revoke' | 'expired';
  note: string;
  createdAt: string;
}

export interface MyMembershipSummary {
  hasActivePlus: boolean;
  activeMembership: UserMembership | null;
  creditsRemaining: number;
  ledger: CreditLedgerEntry[];
  isPilotNoPayment: boolean;
}

export interface AdminAuditLogItem {
  _id: string;
  actor: { _id: string; name: string; email: string };
  campus: string;
  action: string;
  reason: string;
  details: Record<string, unknown>;
  createdAt: string;
}

