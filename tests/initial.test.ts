import { expect, test } from 'vitest';

test('Verify dependencies exist and load', () => {
  const bcrypt = require('bcryptjs');
  const jose = require('jose');
  expect(bcrypt).toBeDefined();
  expect(jose).toBeDefined();
});
