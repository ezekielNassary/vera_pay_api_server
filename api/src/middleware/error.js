'use strict';

const config = require('../config');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

/** Requests that match no route. */
const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} does not exist`));
};

/**
 * Central error handler. Guarantees every failure leaves the API as JSON with
 * a stable shape and that internal details never leak in production.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = err.status || err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'Internal server error';
  let details = err.details;

  // Translate common driver/library errors into meaningful API responses.
  if (err.name === 'SyntaxError' && err.status === 400) {
    code = 'INVALID_JSON';
    message = 'Request body contains invalid JSON';
  } else if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    code = 'DUPLICATE_ENTRY';
    message = 'A record with these details already exists';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    status = 400;
    code = 'INVALID_REFERENCE';
    message = 'Referenced record does not exist';
  } else if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    status = 503;
    code = 'SERVICE_UNAVAILABLE';
    message = 'A dependent service is unavailable';
  }

  if (status >= 500) {
    logger.error(`${req.method} ${req.originalUrl} failed`, err);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} -> ${status} ${code}`, message);
  }

  const body = {
    error: {
      code,
      message: config.isProduction && status >= 500 ? 'Internal server error' : message,
      ...(details ? { details } : {}),
    },
  };

  res.status(status).json(body);
};

module.exports = { notFoundHandler, errorHandler };
