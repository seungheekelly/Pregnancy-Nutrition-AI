import { query } from './_generated/server';

/** Lightweight check that the app can reach your Convex deployment. */
export const ping = query({
  args: {},
  handler: async () => {
    return {
      ok: true as const,
      service: 'mothered',
    };
  },
});
