import type { ReactNode } from 'react';
import { ConvexProvider } from 'convex/react';

import { getConvexClient } from '@/src/lib/convex/client';

interface AppConvexProviderProps {
  children: ReactNode;
}

export function AppConvexProvider({ children }: AppConvexProviderProps) {
  const client = getConvexClient();
  if (!client) return children;
  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
