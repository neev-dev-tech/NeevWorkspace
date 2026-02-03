/**
 * Validation Schemas using Zod
 * Comprehensive input validation for all security-critical endpoints
 */

import { z } from 'zod';

// ============================================
// Authentication Schemas
// ============================================

export const LoginSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .min(5, 'Email is too short')
    .max(255, 'Email is too long')
    .toLowerCase()
    .trim(),
  password: z.string()
    .min(12, 'Password must be at least 12 characters')
    .max(128, 'Password is too long'),
  mfaCode: z.string()
    .length(6, 'MFA code must be 6 digits')
    .regex(/^\d{6}$/, 'MFA code must contain only digits')
    .optional(),
  backupCode: z.string()
    .length(8, 'Backup code must be 8 characters')
    .regex(/^[A-Z0-9]{8}$/, 'Invalid backup code format')
    .optional(),
});

export const RegisterSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .min(5, 'Email is too short')
    .max(255, 'Email is too long')
    .toLowerCase()
    .trim(),
  fullName: z.string()
    .min(2, 'Full name is too short')
    .max(100, 'Full name is too long')
    .trim(),
  password: z.string()
    .min(12, 'Password must be at least 12 characters')
    .max(128, 'Password is too long'),
  confirmPassword: z.string(),
  organizationName: z.string()
    .min(2, 'Organization name is too short')
    .max(100, 'Organization name is too long')
    .trim()
    .optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const PasswordResetRequestSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .toLowerCase()
    .trim(),
});

export const PasswordResetSchema = z.object({
  token: z.string()
    .min(32, 'Invalid reset token')
    .max(128, 'Invalid reset token'),
  password: z.string()
    .min(12, 'Password must be at least 12 characters')
    .max(128, 'Password is too long'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, 'Current password is required'),
  newPassword: z.string()
    .min(12, 'Password must be at least 12 characters')
    .max(128, 'Password is too long'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password",
  path: ["newPassword"],
});

// ============================================
// MFA Schemas
// ============================================

export const MFASetupVerifySchema = z.object({
  token: z.string()
    .length(6, 'MFA code must be 6 digits')
    .regex(/^\d{6}$/, 'MFA code must contain only digits'),
});

export const MFADisableSchema = z.object({
  password: z.string()
    .min(1, 'Password is required'),
  token: z.string()
    .length(6, 'MFA code must be 6 digits')
    .regex(/^\d{6}$/, 'MFA code must contain only digits')
    .optional(),
  backupCode: z.string()
    .length(8, 'Backup code must be 8 characters')
    .optional(),
}).refine((data) => data.token || data.backupCode, {
  message: "Either MFA code or backup code is required",
});

// ============================================
// API Key Schemas
// ============================================

export const ApiKeyCreateSchema = z.object({
  name: z.string()
    .min(3, 'Name is too short')
    .max(100, 'Name is too long')
    .trim(),
  description: z.string()
    .max(500, 'Description is too long')
    .trim()
    .optional(),
  expiresInDays: z.number()
    .int('Must be a whole number')
    .min(1, 'Must expire in at least 1 day')
    .max(365, 'Cannot expire in more than 365 days')
    .optional(),
  scopes: z.array(z.string())
    .min(1, 'At least one scope is required')
    .optional(),
});

// ============================================
// Refresh Token Schema
// ============================================

export const RefreshTokenSchema = z.object({
  refreshToken: z.string()
    .min(1, 'Refresh token is required')
    .uuid('Invalid refresh token format'),
});

// ============================================
// User Management Schemas
// ============================================

export const CreateUserSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .toLowerCase()
    .trim(),
  fullName: z.string()
    .min(2, 'Full name is too short')
    .max(100, 'Full name is too long')
    .trim(),
  role: z.enum([
    'PLATFORM_ADMIN',
    'ORG_ADMIN',
    'CONTROL_OWNER',
    'INTERNAL_AUDITOR',
    'EXTERNAL_AUDITOR',
    'READ_ONLY_VIEWER'
  ]),
  organizationId: z.string()
    .uuid('Invalid organization ID'),
  sendWelcomeEmail: z.boolean().optional(),
});

export const UpdateUserSchema = z.object({
  fullName: z.string()
    .min(2, 'Full name is too short')
    .max(100, 'Full name is too long')
    .trim()
    .optional(),
  role: z.enum([
    'PLATFORM_ADMIN',
    'ORG_ADMIN',
    'CONTROL_OWNER',
    'INTERNAL_AUDITOR',
    'EXTERNAL_AUDITOR',
    'READ_ONLY_VIEWER'
  ]).optional(),
});

// ============================================
// Common Schemas
// ============================================

export const UUIDSchema = z.string().uuid('Invalid ID format');

export const PaginationSchema = z.object({
  page: z.number()
    .int('Page must be a whole number')
    .min(1, 'Page must be at least 1')
    .default(1),
  limit: z.number()
    .int('Limit must be a whole number')
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit cannot exceed 100')
    .default(20),
});

export const DateRangeSchema = z.object({
  startDate: z.string()
    .datetime('Invalid date format')
    .optional(),
  endDate: z.string()
    .datetime('Invalid date format')
    .optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.startDate) <= new Date(data.endDate);
  }
  return true;
}, {
  message: "Start date must be before or equal to end date",
  path: ["endDate"],
});

// ============================================
// Helper Functions
// ============================================

export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  return { success: false, errors: result.error };
}

export function formatZodErrors(error: z.ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};
  
  for (const issue of error.issues) {
    const path = issue.path.join('.');
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(issue.message);
  }
  
  return formatted;
}
