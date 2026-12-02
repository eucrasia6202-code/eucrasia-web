/**
 * Central export for all middleware.
 * Add auth, validation, error handling, etc. here.
 */

// Example: simple request logger (optional)
export const requestLogger = (req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
};
