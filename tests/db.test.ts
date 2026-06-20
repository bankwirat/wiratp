/**
 * @vitest-environment node
 */
import { expect, test } from 'vitest';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

test('Verify users insert and select query', async () => {
  process.env.DATABASE_URL = 'sqlite.db';
  const testId = 'test-id-' + Date.now();
  await db.insert(users).values({
    id: testId,
    name: 'Test User',
    username: 'test_' + testId,
    passwordHash: 'dummyhash',
    role: 'viewer',
    createdAt: Date.now(),
  });

  const results = await db.select().from(users).where(eq(users.id, testId));
  expect(results.length).toBe(1);
  expect(results[0].name).toBe('Test User');
});
