import React from 'react';
import { Link } from 'react-router-dom';
import type { AdminReport, ReportReason, ReportStatus } from '../types/admin.types';
import { Badge, Button } from '@/components/ui';
import {
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  ShieldAlert,
} from 'lucide-react';

interface AdminReportsTableProps {
  reports: AdminReport[];
  onResolveReport: (id: string, status: 'resolved' | 'dismissed') => void;
  isResolving?: boolean;
}

const reasonColors: Record<ReportReason, string> = {
  'Inappropriate content': 'bg-rose-50 text-rose-700 border-rose-200',
  'Wrong price / scam': 'bg-amber-50 text-amber-700 border-amber-200',
  'Fake book / copyright': 'bg-purple-50 text-purple-700 border-purple-200',
  'Already sold': 'bg-blue-50 text-blue-700 border-blue-200',
  Other: 'bg-slate-50 text-slate-700 border-slate-200',
};

const statusBadgeVariant = (status: ReportStatus): 'warning' | 'success' | 'neutral' => {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'resolved':
      return 'success';
    case 'dismissed':
      return 'neutral';
  }
};

export const AdminReportsTable: React.FC<AdminReportsTableProps> = ({
  reports,
  onResolveReport,
  isResolving = false,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-4">Listing</th>
              <th className="py-3 px-4">Reporter</th>
              <th className="py-3 px-4">Reason & Details</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4 text-right">Moderation Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 mb-3">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <p className="font-semibold text-slate-800 text-sm">No pending reports</p>
                  <p className="text-slate-400 text-xs mt-1">
                    The marketplace is safe and adhering to community guidelines.
                  </p>
                </td>
              </tr>
            ) : (
              reports.map((report) => {
                const isPending = report.status === 'pending';

                return (
                  <tr key={report._id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Listing */}
                    <td className="py-3.5 px-4 max-w-xs">
                      {report.listing ? (
                        <div>
                          <Link
                            to={`/listings/${report.listing._id}`}
                            target="_blank"
                            className="font-bold text-slate-900 hover:text-indigo-600 flex items-center gap-1 group truncate"
                          >
                            <span className="truncate">{report.listing.title}</span>
                            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </Link>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                            <span>₹{report.listing.price}</span>
                            <span>•</span>
                            <span>{report.listing.campus}</span>
                            {report.listing.isDeleted && (
                              <span className="text-rose-500 font-semibold">• Deleted</span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Listing no longer available</span>
                      )}
                    </td>

                    {/* Reporter */}
                    <td className="py-3.5 px-4">
                      {report.reporter ? (
                        <div>
                          <div className="font-semibold text-slate-800">{report.reporter.name}</div>
                          <div className="text-slate-400 text-[11px]">{report.reporter.email}</div>
                          <div className="text-slate-400 text-[10px]">{report.reporter.campus}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Unknown</span>
                      )}
                    </td>

                    {/* Reason & Details */}
                    <td className="py-3.5 px-4 max-w-sm">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                            reasonColors[report.reason] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <ShieldAlert className="w-3 h-3" />
                          {report.reason}
                        </span>
                        {report.details && (
                          <p className="text-[11px] text-slate-600 bg-slate-50 rounded p-1.5 border border-slate-100 mt-1 line-clamp-2">
                            "{report.details}"
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <Badge variant={statusBadgeVariant(report.status)} size="sm">
                        {report.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                        {report.status === 'resolved' && <CheckCircle className="w-3 h-3 mr-1" />}
                        {report.status === 'dismissed' && <XCircle className="w-3 h-3 mr-1" />}
                        {report.status}
                      </Badge>
                      {report.resolvedBy && (
                        <div className="text-[10px] text-slate-400 mt-1">
                          by {report.resolvedBy.name}
                        </div>
                      )}
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {new Date(report.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      {isPending ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="primary"
                            size="sm"
                            className="text-xs h-7 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                            onClick={() => onResolveReport(report._id, 'resolved')}
                            disabled={isResolving}
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Resolve
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            className="text-xs h-7 px-2.5 text-slate-600 hover:bg-slate-100"
                            onClick={() => onResolveReport(report._id, 'dismissed')}
                            disabled={isResolving}
                          >
                            <XCircle className="w-3 h-3 mr-1" />
                            Dismiss
                          </Button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px] italic">Completed</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
