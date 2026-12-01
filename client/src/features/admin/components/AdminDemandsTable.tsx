import React from 'react';
import type { AdminDemand } from '../types/admin.types';
import { Badge } from '@/components/ui';
import { Bookmark, IndianRupee, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import type { DemandStatus } from '@/types/demand.types';

interface AdminDemandsTableProps {
  demands: AdminDemand[];
}

const statusBadgeVariant = (
  status: DemandStatus,
  isDeleted: boolean
): 'success' | 'warning' | 'neutral' | 'danger' => {
  if (isDeleted) return 'danger';
  switch (status) {
    case 'open':
      return 'success';
    case 'fulfilled':
      return 'neutral';
    case 'expired':
      return 'warning';
  }
};

export const AdminDemandsTable: React.FC<AdminDemandsTableProps> = ({ demands }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-4">Requested Book</th>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Max Budget</th>
              <th className="py-3 px-4">Campus</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Requested On</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {demands.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No book requests found
                </td>
              </tr>
            ) : (
              demands.map((demand) => (
                <tr key={demand._id} className="hover:bg-slate-50/70 transition-colors">
                  {/* Book Details */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 shrink-0 flex items-center justify-center">
                        <Bookmark className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-sm truncate max-w-xs">
                          {demand.bookTitle}
                        </div>
                        <div className="text-slate-400 text-[11px] truncate">
                          {demand.courseCode && `Course: ${demand.courseCode}`}{' '}
                          {demand.semester && `• Sem ${demand.semester}`}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Requester */}
                  <td className="py-3.5 px-4">
                    {demand.requester ? (
                      <div>
                        <div className="font-semibold text-slate-800">{demand.requester.name}</div>
                        <div className="text-slate-400 text-[11px]">{demand.requester.email}</div>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Unknown</span>
                    )}
                  </td>

                  {/* Budget */}
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    {demand.maxBudget != null && demand.maxBudget > 0 ? (
                      <span className="flex items-center">
                        <IndianRupee className="w-3 h-3 text-slate-400" />
                        {demand.maxBudget}
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal">Flexible</span>
                    )}
                  </td>

                  {/* Campus */}
                  <td className="py-3.5 px-4 font-medium text-slate-700">{demand.campus}</td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    <Badge variant={statusBadgeVariant(demand.status, demand.isDeleted)} size="sm">
                      {demand.isDeleted ? (
                        <>
                          <AlertCircle className="w-3 h-3 mr-1 text-rose-500" />
                          Deleted
                        </>
                      ) : demand.status === 'open' ? (
                        <>
                          <Clock className="w-3 h-3 mr-1 text-emerald-500" />
                          Open
                        </>
                      ) : demand.status === 'fulfilled' ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Fulfilled
                        </>
                      ) : (
                        'Expired'
                      )}
                    </Badge>
                  </td>

                  {/* Date */}
                  <td className="py-3.5 px-4 text-right text-slate-500 text-[11px]">
                    {new Date(demand.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
