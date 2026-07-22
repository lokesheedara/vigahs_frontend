// validators.test.ts - Unit tests for validation schemas
import { describe, it, expect } from 'vitest';
import { emailSchema, passwordSchema, loginSchema } from './validators';

describe('Email Validation Schema', () => {
  /**
   * **Validates: Requirements 2.1**
   * Email must contain exactly one "@" with valid domain containing "."
   */

  it('accepts valid email addresses', () => {
    const validEmails = [
      'user@example.com',
      'test@domain.org',
      'name.surname@company.co.uk',
      'a@b.c',
    ];

    for (const email of validEmails) {
      const result = emailSchema.safeParse(email);
      expect(result.success, `Expected "${email}" to be valid`).toBe(true);
    }
  });

  it('rejects emails without @ symbol', () => {
    const result = emailSchema.safeParse('userexample.com');
    expect(result.success).toBe(false);
  });

  it('rejects emails with multiple @ symbols', () => {
    const result = emailSchema.safeParse('user@@example.com');
    expect(result.success).toBe(false);
  });

  it('rejects emails without characters before @', () => {
    const result = emailSchema.safeParse('@example.com');
    expect(result.success).toBe(false);
  });

  it('rejects emails without dot in domain', () => {
    const result = emailSchema.safeParse('user@example');
    expect(result.success).toBe(false);
  });

  it('rejects emails without characters before dot in domain', () => {
    const result = emailSchema.safeParse('user@.com');
    expect(result.success).toBe(false);
  });

  it('rejects emails without characters after dot in domain', () => {
    const result = emailSchema.safeParse('user@example.');
    expect(result.success).toBe(false);
  });

  it('rejects empty string', () => {
    const result = emailSchema.safeParse('');
    expect(result.success).toBe(false);
  });
});

describe('Password Validation Schema', () => {
  /**
   * **Validates: Requirements 2.2, 2.7**
   * Password: trim whitespace, min 8 chars, max 128 chars
   */

  it('accepts passwords with 8 or more characters', () => {
    const result = passwordSchema.safeParse('password');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe('password');
    }
  });

  it('trims leading whitespace before validation', () => {
    const result = passwordSchema.safeParse('   password');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe('password');
    }
  });

  it('trims trailing whitespace before validation', () => {
    const result = passwordSchema.safeParse('password   ');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe('password');
    }
  });

  it('trims both leading and trailing whitespace', () => {
    const result = passwordSchema.safeParse('   password   ');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe('password');
    }
  });

  it('rejects passwords shorter than 8 characters after trimming', () => {
    const result = passwordSchema.safeParse('   short   ');
    expect(result.success).toBe(false);
  });

  it('rejects empty strings', () => {
    const result = passwordSchema.safeParse('');
    expect(result.success).toBe(false);
  });

  it('rejects strings with only whitespace', () => {
    const result = passwordSchema.safeParse('        ');
    expect(result.success).toBe(false);
  });

  it('accepts passwords up to 128 characters', () => {
    const password128 = 'a'.repeat(128);
    const result = passwordSchema.safeParse(password128);
    expect(result.success).toBe(true);
  });

  it('rejects passwords exceeding 128 characters', () => {
    const password129 = 'a'.repeat(129);
    const result = passwordSchema.safeParse(password129);
    expect(result.success).toBe(false);
  });

  it('rejects passwords that exceed 128 characters after trimming', () => {
    const password129 = '  ' + 'a'.repeat(129) + '  ';
    const result = passwordSchema.safeParse(password129);
    expect(result.success).toBe(false);
  });
});

describe('Login Schema', () => {
  /**
   * **Validates: Requirements 2.1, 2.2, 2.7**
   * Combines email, password, and rememberMe fields
   */

  it('accepts valid login data', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: 'validpassword',
      rememberMe: true,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('user@example.com');
      expect(result.data.password).toBe('validpassword');
      expect(result.data.rememberMe).toBe(true);
    }
  });

  it('defaults rememberMe to false when not provided', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: 'validpassword',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.rememberMe).toBe(false);
    }
  });

  it('rejects invalid email in login data', () => {
    const result = loginSchema.safeParse({
      email: 'invalid-email',
      password: 'validpassword',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid password in login data', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: 'short',
    });
    expect(result.success).toBe(false);
  });
});
