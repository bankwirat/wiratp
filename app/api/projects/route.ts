import { NextResponse } from 'next/server';
import { db } from '@/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export async function GET() {
  try {
    const items = await db.select().from(projects);
    return NextResponse.json({ projects: items });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Database error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { title, description, url, screenshot, tags, sortOrder } = await req.json();

    if (!title || !description || !url) {
      return NextResponse.json({ error: 'Missing title, description, or url' }, { status: 400 });
    }

    const inserted = await db.insert(projects).values({
      title,
      description,
      url,
      screenshot: screenshot || '',
      tags: tags || '',
      sortOrder: sortOrder ? parseInt(sortOrder) : 0,
      createdAt: Date.now(),
    }).returning();

    return NextResponse.json({ success: true, project: inserted[0] });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing project ID' }, { status: 400 });
    }

    await db.delete(projects).where(eq(projects.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Database error' }, { status: 500 });
  }
}
