// lib/auth/validators.ts
import { z } from 'zod';

/**
 * Email validation schema
 * - Must contain exactly one "@" symbol
 * - Must have at least one character before "@"
 * - Domain must contain at least one "." with characters before and after it
 *
 * **Validates: Requirements 2.1**
 */
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .refine(
    (value) => {
      // Count "@" symbols - must be exactly one
      const atCount = (value.match(/@/g) || []).length;
      if (atCount !== 1) return false;

      const [localPart, domain] = value.split('@');

      // Must have at least one character before "@"
      if (!localPart || localPart.length === 0) return false;

      // Domain must exist and contain at least one "."
      if (!domain || !domain.includes('.')) return false;

      // Domain must have characters before and after the "."
      const dotIndex = domain.indexOf('.');
      const beforeDot = domain.substring(0, dotIndex);
      const afterDot = domain.substring(dotIndex + 1);

      if (!beforeDot || beforeDot.length === 0) return false;
      if (!afterDot || afterDot.length === 0) return false;

      return true;
    },
    { message: 'Please enter a valid email address' }
  );

/**
 * Password validation schema
 * - Trims leading/trailing whitespace before validation
 * - Must be at least 8 characters after trimming
 * - Must not exceed 128 characters after trimming
 *
 * **Validates: Requirements 2.2, 2.7**
 */
export const passwordSchema = z
  .string()
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must not exceed 128 characters')
  );

/**
 * Login form validation schema
 * Combines email, password, and rememberMe fields
 *
 * **Validates: Requirements 2.1, 2.2, 2.7**
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  rememberMe: z.boolean().default(false),
});

export type LoginSchema = z.infer<typeof loginSchema>;
