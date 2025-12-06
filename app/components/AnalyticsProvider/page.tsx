// app/components/AnalyticsProvider.tsx
'use client';

import { useEffect } from 'react';
import { getAnalytics, isSupported, Analytics } from 'firebase/analytics';
import app from '@/lib/firebase';

let analytics: Analytics | null = null;

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize analytics only on client side
    const initAnalytics = async () => {
      if (typeof window !== 'undefined' && await isSupported()) {
        analytics = getAnalytics(app);
      }
    };
    
    initAnalytics();
  }, []);

  return <>{children}</>;
}

export { analytics };