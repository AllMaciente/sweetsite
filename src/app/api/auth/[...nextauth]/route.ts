import NextAuth from 'next-auth';
import type { NextRequest } from 'next/server';
import { authOptions } from '@/lib/auth';

function syncAuthUrlWithRequest(req: NextRequest) {
  if (process.env.NODE_ENV !== 'development') return;

  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!host) return;

  const proto = req.headers.get('x-forwarded-proto') ?? 'http';
  process.env.NEXTAUTH_URL = `${proto}://${host}`;
}

const nextAuthHandler = NextAuth(authOptions);

async function handler(req: NextRequest, context: { params: Promise<{ nextauth: string[] }> }) {
  syncAuthUrlWithRequest(req);
  return nextAuthHandler(req, context);
}

export { handler as GET, handler as POST };
