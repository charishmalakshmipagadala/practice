import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema, loginSchema } from '../../src/schemas/auth.schemas.js';

describe('registerSchema', () => {
  test('trims and lowercases the email', () => {
    const data = registerSchema.parse({ email: '  Alice@Test.COM ', password: 'password123' });
    assert.equal(data.email, 'alice@test.com');
  });

  test('does NOT trim the password (spaces are part of it)', () => {
    const data = registerSchema.parse({ email: 'a@b.com', password: ' pass word ' });
    assert.equal(data.password, ' pass word ');
  });

  test('rejects an invalid email', () => {
    const result = registerSchema.safeParse({ email: 'not-an-email', password: 'password123' });
    assert.equal(result.success, false);
    assert.deepEqual(result.error.issues[0].path, ['email']);
  });

  test('password must be 8 to 72 characters', () => {
    const check = (password) => registerSchema.safeParse({ email: 'a@b.com', password }).success;
    assert.equal(check('x'.repeat(7)), false);
    assert.equal(check('x'.repeat(8)), true);
    assert.equal(check('x'.repeat(72)), true);
    assert.equal(check('x'.repeat(73)), false);
  });

  test('strips unknown fields such as isAdmin', () => {
    const data = registerSchema.parse({ email: 'a@b.com', password: 'password123', isAdmin: true });
    assert.equal('isAdmin' in data, false);
  });
});

describe('loginSchema', () => {
  test('allows short passwords (old accounts may predate the length rules)', () => {
    assert.equal(loginSchema.safeParse({ email: 'a@b.com', password: 'abc' }).success, true);
  });

  test('rejects an empty password', () => {
    assert.equal(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success, false);
  });
});
