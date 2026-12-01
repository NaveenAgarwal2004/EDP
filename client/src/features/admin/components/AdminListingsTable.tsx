import React from 'react';
import { Link } from 'react-router-dom';
import type { AdminListing } from '../types/admin.types';
import { Badge, Button } from '@/components/ui';
import { BookOpen, ExternalLink, Trash2, IndianRupee } from 'lucide-react';

interface AdminListingsTableProps {
  listings: AdminListing[];
  onDeleteListing: (id: string, hard?: boolean) => void;
  isDeleting?: boolean;
}

export const AdminListingsTable: React.FC<AdminListingsTableProps> = ({
  listings,
  onDeleteListing,
  isDeleting = false,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-4">Book Listing</th>
              <th className="py-3 px-4">Seller</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Campus</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Moderation Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {listings.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No listings found matching filter
                </td>
              </tr>
            ) : (
              listings.map((listing) => (
                <tr key={listing._id} className="hover:bg-slate-50/70 transition-colors">
                  {/* Book */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-11 rounded-lg bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-indigo-400" />
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/listings/${listing._id}`}
                          target="_blank"
                          className="font-bold text-slate-900 hover:text-indigo-600 flex items-center gap-1 group truncate max-w-xs"
                        >
                          <span className="truncate">{listing.title}</span>
                          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </Link>
                        <div className="text-slate-400 text-[11px] truncate">
                          by {listing.author} {listing.courseCode && `• ${listing.courseCode}`}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Seller */}
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-800">
                      {listing.lister?.name || 'Unknown'}
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      {listing.lister?.email || 'N/A'}
                    </div>
                  </td>

                  {/* Price */}
                  <td className="py-3.5 px-4 font-bold text-indigo-600">
                    <span className="flex items-center">
                      <IndianRupee className="w-3 h-3 stroke-[2.5]" />
                      <span>{listing.price}</span>
                    </span>
                  </td>

                  {/* Campus */}
                  <td className="py-3.5 px-4 font-medium text-slate-700">
                    {listing.campus}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    {listing.isDeleted ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                        DELETED
                      </span>
                    ) : (
                      <Badge
                        variant={
                          listing.status === 'active'
                            ? 'success'
                            : listing.status === 'sold'
                            ? 'danger'
                            : 'neutral'
                        }
                      >
                        {listing.status.toUpperCase()}
                      </Badge>
                    )}
                  </td>

                  {/* Moderation Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {!listing.isDeleted && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            if (confirm(`Remove listing "${listing.title}"?`)) {
                              onDeleteListing(listing._id, false);
                            }
                          }}
                          isLoading={isDeleting}
                          className="text-[11px] h-7 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          Remove
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (
                            confirm(
                              `Permanently delete "${listing.title}"? This cannot be undone.`
                            )
                          ) {
                            onDeleteListing(listing._id, true);
                          }
                        }}
                        isLoading={isDeleting}
                        title="Permanent Hard Delete"
                        className="text-[11px] h-7 px-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
