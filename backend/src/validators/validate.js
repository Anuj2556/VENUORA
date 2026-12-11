import { ApiError } from '../utils/ApiError.js';

/**
 * Parse input data using a Zod schema and throw a 400 ApiError on failure.
 */
export function parseWithSchema(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(', ');
    throw new ApiError(400, message);
  }
  return result.data;
}
