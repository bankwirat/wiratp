import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { name, username, password, role, adminPasscode } = await req.json();

    if (!name || !username || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const existing = await db.query.users.findFirst({
      where: eq(users.username, username),
    });

    if (existing) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 400 });
    }

    let finalRole: 'admin' | 'viewer' = 'viewer';
    if (role === 'admin') {
      const expectedCode = process.env.ADMIN_PASSCODE || 'wiratp-admin-secret-2026';
      if (adminPasscode !== expectedCode) {
        return NextResponse.json({ error: 'Invalid admin passcode' }, { status: 400 });
      }
      finalRole = 'admin';
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const newUserId = crypto.randomUUID();

    await db.insert(users).values({
      id: newUserId,
      name,
      username,
      passwordHash,
      role: finalRole,
      createdAt: Date.now(),
    });

    const token = await signToken({ userId: newUserId, username, role: finalRole });

    const response = NextResponse.json({ success: true, user: { name, username, role: finalRole } });
    response.cookies.set('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 2, // 2 hours
    });

    return response;
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
