import { ConvexHttpClient } from 'convex/browser';
import { ConvexReactClient } from 'convex/react';

const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL?.trim();

export function getConvexUrl(): string | undefined {
  return convexUrl || undefined;
}

export function isConvexConfigured(): boolean {
  return Boolean(convexUrl);
}

let client: ConvexReactClient | null = null;
let httpClient: ConvexHttpClient | null = null;

/** Shared Convex client (WebSocket) — use for queries and actions from the app. */
export function getConvexClient(): ConvexReactClient | null {
  if (!convexUrl) return null;
  if (!client) {
    client = new ConvexReactClient(convexUrl, {
      unsavedChangesWarning: false,
    });
  }
  return client;
}

/** HTTP client for one-shot mutations that should not wait on the websocket. */
export function getConvexHttpClient(): ConvexHttpClient | null {
  if (!convexUrl) return null;
  if (!httpClient) {
    httpClient = new ConvexHttpClient(convexUrl);
  }
  return httpClient;
}

export async function isConvexGeminiConfigured(): Promise<boolean> {
  if (!isConvexConfigured()) return false;
  const convex = getConvexClient();
  if (!convex) return false;

  try {
    const { api } = await import('@/convex/_generated/api');
    return await convex.query(api.scanning.isGeminiConfigured, {});
  } catch (error) {
    console.error('[convex] isGeminiConfigured failed:', error);
    return false;
  }
}

export async function isConvexUsdaFdcConfigured(): Promise<boolean> {
  if (!isConvexConfigured()) return false;
  const convex = getConvexClient();
  if (!convex) return false;

  try {
    const { api } = await import('@/convex/_generated/api');
    return await convex.query(api.scanning.isUsdaFdcConfigured, {});
  } catch (error) {
    console.error('[convex] isUsdaFdcConfigured failed:', error);
    return false;
  }
}

export async function pingConvex(): Promise<boolean> {
  if (!isConvexConfigured()) return false;
  const convex = getConvexClient();
  if (!convex) return false;

  try {
    const { api } = await import('@/convex/_generated/api');
    const result = await convex.query(api.health.ping, {});
    return result.ok === true;
  } catch (error) {
    console.error('[convex] ping failed:', error);
    return false;
  }
}
