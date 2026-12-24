const { isReady } = require('../config/db');
const ApiError = require('../utils/ApiError');

/** Fails fast with 503 instead of queueing queries while the database is unreachable. */
module.exports = (req, res, next) =>
  isReady() ? next() : next(new ApiError(503, 'Service temporarily unavailable. Please try again shortly.'));
