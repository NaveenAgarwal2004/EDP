import React from 'react';
import type { AdminUser } from '../types/admin.types';
import { Badge, Button } from '@/components/ui';
import { ShieldCheck, ShieldAlert, CheckCircle2, Ban } from 'lucide-react';

interface AdminUsersTableProps {
  users: AdminUser[];
  onToggleActive: (id: string) => void;
  onToggleVerify: (id: string) => void;
  isTogglingActive?: boolean;
  isTogglingVerify?: boolean;
}

export const AdminUsersTable: React.FC<AdminUsersTableProps> = ({
  users,
  onToggleActive,
  onToggleVerify,
  isTogglingActive = false,
  isTogglingVerify = false,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Campus</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Email Status</th>
              <th className="py-3 px-4">Account</th>
              <th className="py-3 px-4 text-right">Admin Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No users found matching query
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id} className="hover:bg-slate-50/70 transition-colors">
                  {/* Name & Email */}
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 text-sm">{user.name}</div>
                    <div className="text-slate-400 text-[11px]">{user.email}</div>
                    {user.phone && (
                      <div className="text-slate-400 text-[11px]">Phone: {user.phone}</div>
                    )}
                  </td>

                  {/* Campus */}
                  <td className="py-3.5 px-4 font-medium text-slate-700">
                    {user.campus}
                  </td>

                  {/* Role */}
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                        user.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  {/* Verification */}
                  <td className="py-3.5 px-4">
                    {user.isEmailVerified ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-xs">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-xs">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Unverified</span>
                      </span>
                    )}
                  </td>

                  {/* Account Status */}
                  <td className="py-3.5 px-4">
                    <Badge variant={user.isActive ? 'success' : 'danger'}>
                      {user.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                    </Badge>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant={user.isActive ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => onToggleActive(user._id)}
                        isLoading={isTogglingActive}
                        className="text-[11px] h-7 px-2"
                      >
                        {user.isActive ? (
                          <span className="flex items-center gap-1 text-red-600">
                            <Ban className="w-3 h-3" />
                            <span>Deactivate</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Activate</span>
                          </span>
                        )}
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onToggleVerify(user._id)}
                        isLoading={isTogglingVerify}
                        title="Toggle verification"
                        className="text-[11px] h-7 px-2 text-indigo-600 hover:text-indigo-800"
                      >
                        {user.isEmailVerified ? 'Unverify' : 'Verify'}
                      </Button>
                    </div>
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
