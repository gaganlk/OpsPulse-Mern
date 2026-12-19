import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req[property] against a Zod schema and replaces it with parsed data.
 */
export const validate = (schema, property = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[property]);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || property,
      message: issue.message,
    }));
    return next(new ApiError(400, 'Validation failed', details));
  }
  req[property] = result.data;
  return next();
};
