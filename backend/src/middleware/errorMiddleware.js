import { ApiError } from '../utils/ApiError.js';

/**
 * Central Express error handler returning consistent JSON error responses.
 */
export function errorMiddleware(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
    return res.status(400).json({ message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource ID format.' });
  }

  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      message: `A record with this ${duplicateField} already exists.`,
    });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({ message: 'Internal server error.' });
}
