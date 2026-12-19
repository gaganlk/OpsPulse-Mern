import { z } from 'zod';
import { INCIDENT_SEVERITIES, INCIDENT_STATUSES } from '../models/Incident.js';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');

const optionalObjectIdOrNull = z
  .union([objectIdSchema, z.literal(''), z.null()])
  .optional()
  .transform((val) => (val === '' || val === undefined ? null : val));

export const createIncidentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  severity: z.enum(INCIDENT_SEVERITIES).default('P2'),
  status: z.enum(INCIDENT_STATUSES).default('open'),
  serviceId: objectIdSchema,
  runbookId: optionalObjectIdOrNull,
  assignee: z.string().trim().min(2).max(80).optional().default('On-Call Engineer'),
  rootCause: z.string().trim().max(1000).optional().default(''),
});

export const updateIncidentSchema = z
  .object({
    title: z.string().trim().min(3).max(140).optional(),
    description: z.string().trim().min(5).max(2000).optional(),
    severity: z.enum(INCIDENT_SEVERITIES).optional(),
    status: z.enum(INCIDENT_STATUSES).optional(),
    serviceId: objectIdSchema.optional(),
    runbookId: optionalObjectIdOrNull,
    assignee: z.string().trim().min(2).max(80).optional(),
    rootCause: z.string().trim().max(1000).optional(),
    note: z.string().trim().max(500).optional(),
    author: z.string().trim().max(80).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const addTimelineNoteSchema = z.object({
  message: z.string().trim().min(2, 'Timeline note must be at least 2 characters').max(500),
  author: z.string().trim().min(2).max(80).optional().default('On-Call Engineer'),
});
