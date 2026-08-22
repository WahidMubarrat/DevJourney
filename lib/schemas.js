import { z } from 'zod';

/** Shared validation — forms AND api payloads use these (HLD convention). */

export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('That doesn’t look like an email');

export const passwordSchema = z.string().min(6, 'Password needs at least 6 characters');

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = z.object({
  displayName: z.string().min(1, 'Tell us your name').max(60),
  email: emailSchema,
  password: passwordSchema,
});

export const profileSchema = z.object({
  display_name: z.string().max(60).catch(''),
  university: z.string().nullish(),
  avatar_url: z.string().url().nullish(),
  bio: z.string().nullish(),
  github_url: z.string().url().nullish(),
});
