import { z } from 'zod';
import { SERVICE_ENVIRONMENTS, SERVICE_STATUSES } from '../models/Service.js';

const optionalUrlSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || /^https?:\/\/.+/.test(val), {
    message: 'Endpoint URL must start with http:// or https://',
  })
  .optional()
  .default('');

export const createServiceSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  environment: z.enum(SERVICE_ENVIRONMENTS).default('production'),
  ownerTeam: z.string().trim().min(2, 'Owner team must be at least 2 characters').max(60),
  status: z.enum(SERVICE_STATUSES).default('operational'),
  endpointUrl: optionalUrlSchema,
  description: z.string().trim().max(400).optional().default(''),
});

export const updateServiceSchema = createServiceSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);
