import { ApiError } from '../utils/ApiError.js';

/**
 * Restrict route access to authenticated users with the 'admin' role.
 */
export function adminMiddleware(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Admin access is required for this action.'));
  }
  next();
}
