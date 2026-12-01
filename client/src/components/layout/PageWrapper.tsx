import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { PwaInstallPrompt } from '@/components/common/PwaInstallPrompt';

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  hideFooter?: boolean;
}

export const PageWrapper: React.FC<PageWrapperProps> = ({
  children,
  className = '',
  hideFooter = false,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className={`flex-1 outline-none ${className}`}>
        {children}
      </main>
      {!hideFooter && <Footer />}
      <PwaInstallPrompt />
    </div>
  );
};

