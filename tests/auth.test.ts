/**
 * @vitest-environment node
 */
import { expect, test } from 'vitest';

test('Test token signing and verification', async () => {
  // @ts-ignore
  const { signToken, verifyToken } = await import('@/lib/auth');
  const token = await signToken({ userId: '123', username: 'test', role: 'admin' });
  const payload = await verifyToken(token);
  expect(payload?.role).toBe('admin');
});
