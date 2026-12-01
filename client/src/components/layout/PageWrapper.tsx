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
      <Navbar />
      <main className={`flex-1 ${className}`}>{children}</main>
      {!hideFooter && <Footer />}
      <PwaInstallPrompt />
    </div>
  );
};

