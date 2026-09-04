import { getConvexHttpClient, isConvexConfigured } from '@/src/lib/convex/client';

export interface RemoteAccount {
  email: string;
  role: 'mom' | 'companion';
  inviteCode?: string;
}

async function convexApi() {
  const convex = getConvexHttpClient();
  if (!convex || !isConvexConfigured()) return null;
  const { api } = await import('@/convex/_generated/api');
  return { convex, api };
}

export async function publishAccount(input: {
  email: string;
  password: string;
  role: 'mom' | 'companion';
  inviteCode?: string;
}): Promise<void> {
  const client = await convexApi();
  if (!client) return;
  await client.convex.mutation(client.api.accounts.upsertAccount, {
    email: input.email,
    password: input.password,
    role: input.role,
    inviteCode: input.inviteCode,
  });
}

export async function signInRemoteAccount(
  email: string,
  password: string
): Promise<RemoteAccount | null> {
  const client = await convexApi();
  if (!client) return null;
  try {
    const result = await client.convex.mutation(client.api.accounts.signInAccount, {
      email,
      password,
    });
    if (!result) return null;
    return {
      email: result.email,
      role: result.role,
      inviteCode: result.inviteCode,
    };
  } catch (error) {
    console.error('[auth] signInAccount failed:', error);
    return null;
  }
}
