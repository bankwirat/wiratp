import { expect, test } from 'vitest';
import { db } from '@/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';

test('Verify projects insert, select, and delete queries', async () => {
  process.env.DATABASE_URL = 'sqlite.db';

  // 1. Insert
  const inserted = await db.insert(projects).values({
    title: 'Test Project',
    description: 'This is a test project description',
    url: 'https://testproject.com',
    tags: 'React, Tailwind, Vitest',
    sortOrder: 1,
    createdAt: Date.now(),
  }).returning();

  expect(inserted.length).toBe(1);
  const proj = inserted[0];
  expect(proj.title).toBe('Test Project');
  expect(proj.id).toBeDefined();

  // 2. Select
  const selectResult = await db.select().from(projects).where(eq(projects.id, proj.id));
  expect(selectResult.length).toBe(1);
  expect(selectResult[0].description).toBe('This is a test project description');

  // 3. Delete
  await db.delete(projects).where(eq(projects.id, proj.id));
  const afterDelete = await db.select().from(projects).where(eq(projects.id, proj.id));
  expect(afterDelete.length).toBe(0);
});
