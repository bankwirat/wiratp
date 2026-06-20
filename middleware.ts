import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function middleware(req: NextRequest) {
  const session = req.cookies.get('session')?.value;

  // Verify token for admin management APIs
  if (req.nextUrl.pathname.startsWith('/api/projects')) {
    const isWriteMethod = ['POST', 'PUT', 'DELETE'].includes(req.method);
    if (isWriteMethod) {
      if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const payload = await verifyToken(session);
      if (!payload || payload.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/projects/:path*'],
};
