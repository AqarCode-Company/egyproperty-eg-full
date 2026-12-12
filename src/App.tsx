import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { Suspense, lazy, useEffect, useState } from 'react';
import { SkeletonAdminShell, SkeletonWebShell } from '@egy-property/ui';
import { useAppStore } from './store/useAppStore';

const PublicWebsite = lazy(() =>
  import('./components/PublicWebsite').then((m) => ({ default: m.PublicWebsite }))
);
const AdminPortal = lazy(() =>
  import('./components/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

export default function App() {
  const portal = useAppStore((s) => s.portal);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60_000,
            gcTime: 15 * 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  // Warm the secondary portal chunk in idle time so portal switching is instant
  useEffect(() => {
    const preload = () => {
      if (portal === 'web') {
        void import('./components/AdminPortal');
      } else {
        void import('./components/PublicWebsite');
      }
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(preload, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(preload, 1200);
    return () => window.clearTimeout(timer);
  }, [portal]);

  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={portal === 'admin' ? <SkeletonAdminShell /> : <SkeletonWebShell />}>
          {portal === 'admin' ? <AdminPortal /> : <PublicWebsite />}
        </Suspense>
      </QueryClientProvider>
    </MotionConfig>
  );
}
