import { z } from 'zod';
import { RUNBOOK_CATEGORIES } from '../models/Runbook.js';

const objectIdOrNull = z
  .union([z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid serviceId format'), z.literal(''), z.null()])
  .optional()
  .transform((val) => (val === '' || val === undefined ? null : val));

export const createRunbookSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  category: z.enum(RUNBOOK_CATEGORIES).default('deployment'),
  summary: z.string().trim().min(5, 'Summary must be at least 5 characters').max(400),
  steps: z
    .array(z.string().trim().min(1, 'Step cannot be empty'))
    .min(1, 'Provide at least one remediation step'),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  serviceId: objectIdOrNull,
});

export const updateRunbookSchema = createRunbookSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);
