import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Heart } from 'lucide-react';
import { ECOSYSTEM_MODULES } from '@/utils/ecosystemModules';

export const Footer: React.FC = () => {
  const [currentYear] = React.useState(() => new Date().getFullYear());
  const coreModules = ECOSYSTEM_MODULES.filter(
    (m) => m.id === 'marketplace' || m.id === 'demands'
  );
  const v2Modules = ECOSYSTEM_MODULES.filter(
    (m) => m.id !== 'marketplace' && m.id !== 'demands'
  );

  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-lg text-slate-900">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <BookOpen className="w-4 h-4" />
              </div>
              <span>
                Campus<span className="text-indigo-600">Books</span>
              </span>
            </Link>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Beyond books. Beyond semesters.
            </p>
            <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
              The campus-verified textbook exchange and academic ecosystem built for college
              students. Save money, pass books forward, and grow with seniors on campus.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Campus Verified (@jecrcu.edu.in)</span>
            </div>
          </div>

          {/* Core Marketplace Links */}
          <div className="md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Marketplace
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              {coreModules.map((mod) => (
                <li key={mod.id}>
                  <Link to={mod.path} className="hover:text-indigo-600 transition-colors">
                    {mod.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/add-listing" className="hover:text-indigo-600 transition-colors">
                  Post a Book
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
                  Student Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* V2 Ecosystem Modules */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              V2 Ecosystem
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              {v2Modules.map((mod) => (
                <li key={mod.id}>
                  <Link
                    to={mod.path}
                    className="inline-flex items-center gap-2 hover:text-indigo-600 transition-colors"
                  >
                    <span>{mod.label}</span>
                    {mod.status === 'coming_soon' && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        Soon
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Safety & Info */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Campus Safety
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Always meet in daylight in public campus spots (library, cafeteria, or academic
              blocks). Verify book editions and condition before finalizing any handover.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© {currentYear} CampusBookExchange · Beyond books. Beyond semesters.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 inline" /> for college education
          </p>
        </div>
      </div>
    </footer>
  );
};
