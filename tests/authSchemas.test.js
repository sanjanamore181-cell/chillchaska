import { describe, expect, it } from 'vitest';
import { fieldErrors, loginSchema, passwordSchema, signupSchema } from '../src/lib/schemas.js';
import { authErrorMessage, getInitials, safeRedirect } from '../src/lib/auth.js';

describe('loginSchema', () => {
  it('normalises email and accepts a valid login', () => {
    const parsed = loginSchema.safeParse({
      email: '  Sipper@Example.COM ',
      password: 'Chill123',
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data).toEqual({ email: 'sipper@example.com', password: 'Chill123' });
  });

  it('rejects an invalid email and missing password', () => {
    const parsed = loginSchema.safeParse({ email: 'not-an-email', password: '' });
    expect(parsed.success).toBe(false);
    expect(fieldErrors(parsed.error)).toEqual({
      email: 'Enter a valid email address.',
      password: 'Enter your password.',
    });
  });
});

describe('signupSchema', () => {
  const valid = {
    fullName: 'Chaska Sharma',
    email: 'New@Chill.in',
    password: 'chill1234',
    confirmPassword: 'chill1234',
  };

  it('accepts a valid signup and normalises fields', () => {
    const parsed = signupSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    expect(parsed.data.email).toBe('new@chill.in');
    expect(parsed.data.fullName).toBe('Chaska Sharma');
  });

  it.each([
    ['short', 'Use at least 8 characters.'],
    ['alllettersonly', 'Include at least one number.'],
    ['12345678', 'Include at least one letter.'],
  ])('rejects weak password %s', (password, message) => {
    const parsed = signupSchema.safeParse({ ...valid, password, confirmPassword: password });
    expect(parsed.success).toBe(false);
    expect(fieldErrors(parsed.error).password).toBe(message);
  });

  it('flags mismatched passwords on confirmPassword', () => {
    const parsed = signupSchema.safeParse({ ...valid, confirmPassword: 'chill12345' });
    expect(parsed.success).toBe(false);
    expect(fieldErrors(parsed.error)).toEqual({ confirmPassword: 'Passwords do not match.' });
  });

  it('treats fullName as optional', () => {
    const parsed = signupSchema.safeParse({
      email: valid.email,
      password: valid.password,
      confirmPassword: valid.password,
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data.fullName).toBeUndefined();
  });
});

describe('passwordSchema', () => {
  it('rejects passwords over 72 characters', () => {
    expect(passwordSchema.safeParse('a1'.repeat(37)).success).toBe(false);
  });
});

describe('safeRedirect', () => {
  it('keeps internal paths with query strings', () => {
    expect(safeRedirect('/orders?tab=rewards')).toBe('/orders?tab=rewards');
    expect(safeRedirect('/customize')).toBe('/customize');
  });

  it('falls back for external, protocol-relative and auth-loop targets', () => {
    expect(safeRedirect('https://evil.example', '/customize')).toBe('/customize');
    expect(safeRedirect('//evil.example', '/customize')).toBe('/customize');
    expect(safeRedirect('/login', '/customize')).toBe('/customize');
    expect(safeRedirect('/auth/callback?code=1', '/customize')).toBe('/customize');
    expect(safeRedirect(undefined, '/customize')).toBe('/customize');
  });
});

describe('authErrorMessage', () => {
  it('maps Supabase error codes to friendly copy', () => {
    expect(
      authErrorMessage({ code: 'invalid_credentials', message: 'Invalid login credentials' }),
    ).toMatch(/do not match/);
    expect(authErrorMessage({ code: 'email_not_confirmed' })).toMatch(/not confirmed/);
    expect(authErrorMessage({ status: 429, message: 'rate limit' })).toMatch(/Too many attempts/);
    expect(authErrorMessage(null)).toMatch(/Something went wrong/);
  });
});

describe('getInitials', () => {
  it('derives initials from names and emails', () => {
    expect(getInitials('Chaska Sharma')).toBe('CS');
    expect(getInitials('chill.chaska@example.com')).toBe('CC');
    expect(getInitials('')).toBe('CC');
  });
});
