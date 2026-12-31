import { z } from 'zod';

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'That email is too long.')
  .pipe(z.email('Enter a valid email address.'));

export const emailSchema = emailField;

export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(72, 'Keep your password under 72 characters.')
  .regex(/[A-Za-z]/, 'Include at least one letter.')
  .regex(/\d/, 'Include at least one number.');

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, 'Enter your password.')
    .max(72, 'Keep your password under 72 characters.'),
});

export const signupSchema = z
  .object({
    fullName: z.string().trim().max(80, 'Keep your name under 80 characters.').optional(),
    email: emailField,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export function fieldErrors(error) {
  const result = {};
  if (!error?.issues) return result;

  for (const issue of error.issues) {
    const key = issue.path?.[0];
    if (typeof key === 'string' && !result[key]) {
      result[key] = issue.message;
    }
  }
  return result;
}
