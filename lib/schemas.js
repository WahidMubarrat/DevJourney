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

const optionalUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z.string().url('Enter a valid URL').nullish(),
);

const text = (message) => z.string().trim().min(1, message);

const tagsSchema = z
  .array(z.string().trim().min(1))
  .default([])
  .transform((tags) =>
    Array.from(new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))),
  );

const baseEntryFields = {
  title: text('Title is required'),
  notes: z.string().trim().nullish(),
  link: optionalUrl,
  tags: tagsSchema,
  occurred_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
};

export const problemMetadataSchema = z.object({
  platform: text('Platform is required'),
  difficulty: z.enum(['easy', 'medium', 'hard'], {
    errorMap: () => ({ message: 'Choose easy, medium, or hard' }),
  }),
  topic: text('Topic is required'),
});

export const hackathonMetadataSchema = z.object({
  role: text('Role is required'),
  result: z.string().trim().nullish(),
  tech_used: tagsSchema,
});

export const skillMetadataSchema = z.object({
  category: text('Category is required'),
  level: z.enum(['beginner', 'intermediate', 'advanced'], {
    errorMap: () => ({ message: 'Choose beginner, intermediate, or advanced' }),
  }),
});

export const certificationMetadataSchema = z.object({
  issuer: text('Issuer is required'),
  credential_id: z.string().trim().nullish(),
});

export const entryMetadataSchemas = {
  problem: problemMetadataSchema,
  hackathon: hackathonMetadataSchema,
  skill: skillMetadataSchema,
  certification: certificationMetadataSchema,
};

export const entryTypeSchema = z.enum(['problem', 'hackathon', 'skill', 'certification']);

export const entrySchemas = {
  problem: z.object({
    ...baseEntryFields,
    type: z.literal('problem'),
    metadata: problemMetadataSchema,
  }),
  hackathon: z.object({
    ...baseEntryFields,
    type: z.literal('hackathon'),
    metadata: hackathonMetadataSchema,
  }),
  skill: z.object({
    ...baseEntryFields,
    type: z.literal('skill'),
    metadata: skillMetadataSchema,
  }),
  certification: z.object({
    ...baseEntryFields,
    type: z.literal('certification'),
    metadata: certificationMetadataSchema,
  }),
};

export const entrySchema = z.discriminatedUnion('type', [
  entrySchemas.problem,
  entrySchemas.hackathon,
  entrySchemas.skill,
  entrySchemas.certification,
]);

export const entryFilterSchema = z.object({
  type: entryTypeSchema.optional(),
  search: z.string().trim().optional(),
  tag: z.string().trim().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  limit: z.number().int().min(1).max(50).default(20),
  cursor: z.string().optional(),
});

export const projectSchema = z.object({
  name: text('Project name is required'),
  description: z.string().trim().nullish(),
  status: z.enum(['idea', 'building', 'shipped', 'archived']),
  repo_url: optionalUrl,
  tags: tagsSchema,
  completed_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').nullish(),
  related_entry_ids: z.array(z.string().uuid()).default([]),
});

export const deploymentSchema = z.object({
  project_id: z.string().uuid(),
  label: text('Label is required'),
  url: z.string().url('Enter a valid URL'),
  provider: z.string().trim().nullish(),
});
