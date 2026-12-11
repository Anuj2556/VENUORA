/**
 * Wrap an async Express route handler so rejected promises forward to errorMiddleware.
 */
export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
