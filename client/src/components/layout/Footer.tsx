import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const [currentYear] = React.useState(() => new Date().getFullYear());
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg text-slate-900">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <BookOpen className="w-4 h-4" />
              </div>
              <span>Campus<span className="text-indigo-600">Books</span></span>
            </Link>
            <p className="text-sm text-slate-500 max-w-sm">
              The direct student-to-student textbook marketplace. Save money, reduce waste, and pass your books forward to juniors on campus.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Campus Verified Peer-to-Peer</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/listings" className="hover:text-indigo-600 transition-colors">
                  Browse Textbooks
                </Link>
              </li>
              <li>
                <Link to="/demands" className="hover:text-indigo-600 transition-colors">
                  Demand Board
                </Link>
              </li>
              <li>
                <Link to="/add-listing" className="hover:text-indigo-600 transition-colors">
                  Post a Book
                </Link>
              </li>
              <li>
                <a
                  href="https://forms.gle/campusbookexchange-feedback"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-indigo-600 transition-colors inline-flex items-center gap-1"
                >
                  Exchange Survey
                </a>
              </li>
            </ul>
          </div>

          {/* Safety & Info */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Campus Safety</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Always meet in daylight in public campus spots (library, cafeteria, or academic blocks). Check the book condition before finalizing the exchange.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <p>© {currentYear} CampusBookExchange. Built for campus students.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 inline" /> for college education
          </p>
        </div>
      </div>
    </footer>
  );
};
