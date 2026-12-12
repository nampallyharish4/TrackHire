const { ZodError } = require('zod');

const errorMiddleware = (error, req, res, next) => {
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'Internal server error';
  let errors = Array.isArray(error.errors) ? error.errors : [];

  if (
    error.name === 'MongooseError'
    || error.name === 'MongoNetworkError'
    || error.name === 'MongooseServerSelectionError'
    || (error.message && error.message.includes('buffering timed out'))
  ) {
    console.warn('[TrackHire] Database offline — returning 503 service unavailable');
    return res.status(503).json({
      success: false,
      message: 'Service temporarily unavailable (database offline)',
      errors: [],
    });
  }

  if (error instanceof SyntaxError && error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request payload';
    errors = [];
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    errors = error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message
    }));
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
    errors = [{ field: error.path, message: error.value }];
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists';
    errors = Object.keys(error.keyValue || {}).map((field) => ({
      field,
      message: 'This value is already in use'
    }));
  } else if (
    error.name === 'JsonWebTokenError'
    || error.name === 'TokenExpiredError'
    || error.name === 'NotBeforeError'
  ) {
    statusCode = 401;
    message = 'Invalid or expired token';
    errors = [];
  }

  if (statusCode >= 500) {
    message = process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : message;
    if (process.env.NODE_ENV !== 'production' && error.stack) {
      errors = [error.stack];
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors
  });
};

module.exports = errorMiddleware;

