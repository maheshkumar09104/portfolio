const { z } = require('zod');
const mongoose = require('mongoose');
const { AppError } = require('../utils/AppError');
const { isSafeHttpUrl, stripMongoOperators } = require('../utils/sanitize');

function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = stripMongoOperators(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripMongoOperators(req.params);
  }
  next();
}

function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError('Validation failed. Please check the provided fields.', 400, details));
    }
    req.validatedBody = result.data;
    next();
  };
}

function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const id = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(`Invalid ${paramName} parameter.`, 400));
    }
    next();
  };
}

// Shared reusable Zod helpers
const safeUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .default('')
  .refine((val) => isSafeHttpUrl(val), 'URL must start with http:// or https://');

const optionalDate = z
  .union([z.string().trim(), z.date(), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return null;
    const d = val instanceof Date ? val : new Date(val);
    return Number.isNaN(d.getTime()) ? 'INVALID_DATE' : d;
  })
  .refine((val) => val !== 'INVALID_DATE', 'Invalid date value');

const mediaSchema = z
  .object({
    url: safeUrl,
    publicId: z.string().trim().max(260).optional().default(''),
  })
  .optional()
  .default({ url: '', publicId: '' });

const stringArray = z
  .array(z.string().trim().min(1).max(300))
  .max(100)
  .optional()
  .default([]);

module.exports = {
  sanitizeRequest,
  validateBody,
  validateObjectId,
  safeUrl,
  optionalDate,
  mediaSchema,
  stringArray,
  z,
};
