import { usePathname } from 'expo-router';

export function isCompanionPath(pathname?: string | null): boolean {
  const path = (
    pathname ??
    (typeof window !== 'undefined' ? window.location.pathname : '')
  ).replace(/\/$/, '');
  return path === '/companion' || path.startsWith('/companion/');
}

const PASSTHROUGH_PREFIXES = [
  '/style-guide',
  '/style-guide-glass',
  '/support-circle',
  '/companion-preview',
  '/companion-join',
  '/settings',
];

function prefixCompanion(href: string): string {
  if (href.startsWith('/companion')) return href;
  if (PASSTHROUGH_PREFIXES.some((prefix) => href === prefix || href.startsWith(`${prefix}/`))) {
    return href;
  }
  if (href === '/' || href === '/(tabs)' || href === '/(tabs)/index') return '/companion';
  if (href.startsWith('/(tabs)/')) return `/companion/${href.slice('/(tabs)/'.length)}`;
  if (href === '/(onboarding)/sign-in' || href.startsWith('/(onboarding)/sign-in')) {
    return '/companion/sign-in';
  }
  if (
    href === '/(onboarding)/create-account' ||
    href.startsWith('/(onboarding)/create-account')
  ) {
    return '/companion/create-account';
  }
  if (href.startsWith('/(onboarding)')) return '/companion/sign-in';
  if (!href.startsWith('/')) return `/companion/${href}`;
  return `/companion${href}`;
}

export function resolveHref(pathname: string, href: string): string {
  return isCompanionPath(pathname) ? prefixCompanion(href) : href;
}

export function useResolveHref() {
  const pathname = usePathname();
  return (href: string) => resolveHref(pathname, href);
}
