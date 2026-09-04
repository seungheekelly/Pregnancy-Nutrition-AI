import { router, usePathname } from 'expo-router';
import { useMemo } from 'react';

import { isCompanionPath, resolveHref } from '@/src/features/support-circle/route';
import { useCompanionModeStore } from '@/src/features/support-circle/mode';

type Href = string | { pathname: string; params?: Record<string, string> };

function currentPathname(): string {
  if (typeof window !== 'undefined') return window.location.pathname;
  return '';
}

function companionActive(pathname?: string | null): boolean {
  return isCompanionPath(pathname) || useCompanionModeStore.getState().active;
}

function withMode(pathname: string, href: Href): Href {
  const from = companionActive(pathname) ? '/companion' : pathname;
  if (typeof href === 'string') return resolveHref(from, href);
  return {
    ...href,
    pathname: resolveHref(from, href.pathname),
  };
}

export function appPush(href: Href) {
  router.push(withMode(currentPathname(), href) as never);
}

export function appReplace(href: Href) {
  router.replace(withMode(currentPathname(), href) as never);
}

export function useAppRouter() {
  const pathname = usePathname();
  const active = useCompanionModeStore((s) => s.active);
  const companion = isCompanionPath(pathname) || active;
  return useMemo(
    () => ({
      companion,
      push: (href: Href) => router.push(withMode(companion ? '/companion' : pathname, href) as never),
      replace: (href: Href) =>
        router.replace(withMode(companion ? '/companion' : pathname, href) as never),
    }),
    [pathname, companion]
  );
}
