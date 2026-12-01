import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BookOpen,
  PlusCircle,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  ShieldAlert,
  ChevronDown,
  Bell,
} from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/AuthContext';
import { useNotifications } from '@/features/notifications';
import { ECOSYSTEM_MODULES } from '@/utils/ecosystemModules';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tabletMoreOpen, setTabletMoreOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const notificationsQuery = useNotifications(isAuthenticated && Boolean(user), {
    page: 1,
    limit: 5,
  });
  const unreadCount = notificationsQuery.data?.data?.unreadCount || 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const primaryModules = ECOSYSTEM_MODULES.filter((mod) => mod.status === 'active');
  const comingSoonModules = ECOSYSTEM_MODULES.filter((mod) => mod.status === 'coming_soon');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              className="flex items-center gap-2.5 font-bold text-lg sm:text-xl text-slate-900 group rounded-xl py-1"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-600 group-hover:bg-indigo-700 flex items-center justify-center text-white shadow-xs transition-colors">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="tracking-tight">
                Campus<span className="text-indigo-600">Books</span>
              </span>
            </Link>
            <span className="hidden 2xl:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 whitespace-nowrap">
              {user?.campus || 'JECRC University'}
            </span>
          </div>

          {/* Wide Desktop Nav (1280px+): All 6 V2 Modules Inline */}
          <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-0.5 2xl:gap-1">
            {ECOSYSTEM_MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = isActive(mod.path);
              const isDemand = mod.id === 'demands';
              return (
                <Link
                  key={mod.id}
                  to={mod.path}
                  aria-current={active ? 'page' : undefined}
                  className={`text-xs font-semibold px-2 2xl:px-2.5 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                    active
                      ? isDemand
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{mod.label}</span>
                  {mod.status === 'coming_soon' && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 leading-none">
                      Soon
                    </span>
                  )}
                </Link>
              );
            })}

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                aria-current={isActive('/admin') ? 'page' : undefined}
                className={`text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap ${
                  isActive('/admin')
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'text-rose-600 hover:bg-rose-50'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
          </nav>

          {/* Tablet / Medium Desktop Nav (768px - 1279px): Compact + Ecosystem Menu */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex xl:hidden items-center gap-1.5"
          >
            {primaryModules.map((mod) => {
              const Icon = mod.icon;
              const active = isActive(mod.path);
              const isDemand = mod.id === 'demands';
              return (
                <Link
                  key={mod.id}
                  to={mod.path}
                  aria-current={active ? 'page' : undefined}
                  className={`text-xs font-semibold px-3 py-2 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                    active
                      ? isDemand
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{mod.label}</span>
                </Link>
              );
            })}

            {comingSoonModules.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setTabletMoreOpen((prev) => !prev)}
                  aria-expanded={tabletMoreOpen}
                  aria-haspopup="menu"
                  className="text-xs font-semibold px-3 py-2 rounded-lg transition-colors inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 whitespace-nowrap"
                >
                  <span>V2 Modules</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 leading-none">
                    Soon
                  </span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {tabletMoreOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-lg p-2 space-y-1 z-50"
                  >
                    {comingSoonModules.map((mod) => {
                      const Icon = mod.icon;
                      return (
                        <Link
                          key={mod.id}
                          to={mod.path}
                          role="menuitem"
                          onClick={() => setTabletMoreOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Icon className="w-4 h-4 text-indigo-600" />
                            <span>{mod.label}</span>
                          </span>
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            Coming Soon
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                aria-current={isActive('/admin') ? 'page' : undefined}
                className={`text-xs font-bold px-2.5 py-2 rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap ${
                  isActive('/admin')
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'text-rose-600 hover:bg-rose-50'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Link
              to="/add-listing"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs hover:shadow-sm transition-all whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Post a Book
            </Link>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2 ml-1 pl-2.5 border-l border-slate-200">
                <Link
                  to="/dashboard?tab=notifications"
                  title="Notifications"
                  aria-label={`Notifications (${unreadCount} unread)`}
                  className="relative p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/dashboard"
                  aria-current={isActive('/dashboard') ? 'page' : undefined}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
                    isActive('/dashboard')
                      ? 'bg-slate-100 text-indigo-600'
                      : 'text-slate-700 hover:text-indigo-600'
                  }`}
                >
                  <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                  <span>{user.name?.split(' ')[0] || 'Dashboard'}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Logout"
                  aria-label="Logout"
                  className="p-2 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-2 text-xs font-semibold text-slate-700 hover:text-indigo-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100/80 transition-colors border border-indigo-100 whitespace-nowrap"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu button (minimum 44x44px target) */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 px-4 pt-3 pb-4 space-y-1.5 bg-white shadow-lg"
        >
          {ECOSYSTEM_MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = isActive(mod.path);
            const isDemand = mod.id === 'demands';
            return (
              <Link
                key={mod.id}
                to={mod.path}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold ${
                  active
                    ? isDemand
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{mod.label}</span>
                </span>
                {mod.status === 'coming_soon' && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    Coming Soon
                  </span>
                )}
              </Link>
            );
          })}

          <Link
            to="/add-listing"
            onClick={() => setMobileMenuOpen(false)}
            className="min-h-[44px] flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post a Book</span>
          </Link>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold text-rose-700 bg-rose-50 border border-rose-200"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Admin Moderation Panel</span>
            </Link>
          )}

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[44px] flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive('/dashboard')
                    ? 'bg-slate-100 text-indigo-600'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <UserIcon className="w-4 h-4" />
                <span>My Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="min-h-[44px] w-full flex items-center gap-2 text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center justify-center rounded-xl text-sm font-semibold text-slate-700 bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center justify-center rounded-xl text-sm font-bold text-white bg-indigo-600"
              >
                Sign Up
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
};
