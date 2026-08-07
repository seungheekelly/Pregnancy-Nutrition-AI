/**
 * @deprecated Use getConvexClient() from '@/src/lib/convex/client' instead.
 * Kept for backwards compatibility — returns the shared WebSocket client.
 */
export {
  getConvexClient as getConvexHttpClient,
  isConvexGeminiConfigured,
  pingConvex,
} from '@/src/lib/convex/client';
