import { z } from 'zod';
import { parseWithSchema } from './validate.js';

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required.' })
    .trim()
    .min(2, 'Name must be at least 2 characters long.'),
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .email('Please provide a valid email address.')
    .transform((value) => value.toLowerCase()),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(6, 'Password must be at least 6 characters long.'),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .min(1, 'Email is required.')
    .email('Please provide a valid email address.')
    .transform((value) => value.toLowerCase()),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(1, 'Password is required.'),
});

/**
 * Validate and sanitize registration request body.
 */
export function validateRegisterInput(body) {
  return parseWithSchema(registerSchema, body);
}

/**
 * Validate and sanitize login request body.
 */
export function validateLoginInput(body) {
  return parseWithSchema(loginSchema, body);
}

const changePasswordSchema = z.object({
  currentPassword: z.string({ required_error: 'Current password is required.' }).min(1, 'Current password is required.'),
  newPassword: z.string({ required_error: 'New password is required.' }).min(6, 'New password must be at least 6 characters long.'),
});

export function validateChangePasswordInput(body) {
  return parseWithSchema(changePasswordSchema, body);
}

const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .email('Please provide a valid email address.')
    .transform((value) => value.toLowerCase()),
});

const resetPasswordSchema = z.object({
  token: z.string({ required_error: 'Reset token is required.' }).trim().min(1, 'Reset token is required.'),
  newPassword: z
    .string({ required_error: 'New password is required.' })
    .min(6, 'New password must be at least 6 characters long.'),
});

export function validateForgotPasswordInput(body) {
  return parseWithSchema(forgotPasswordSchema, body);
}

export function validateResetPasswordInput(body) {
  return parseWithSchema(resetPasswordSchema, body);
}
