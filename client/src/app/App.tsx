import React from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { QueryProvider } from './QueryProvider';
import { AuthProvider } from '@/features/auth/hooks/AuthContext';
import { Router } from './Router';

export const App: React.FC = () => {
  return (
    <HelmetProvider>
      <QueryProvider>
        <AuthProvider>
          <Router />
        </AuthProvider>
      </QueryProvider>
    </HelmetProvider>
  );
};

export default App;
