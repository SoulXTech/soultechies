import { ZodError } from 'zod'
import { env } from '../config/env.js'

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: err.errors.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    })
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Database validation error.',
      errors: Object.values(err.errors || {}).map((e) => ({
        field: e.path,
        message: e.message,
      })),
    })
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID format.',
    })
  }

  if (err?.message === 'Origin not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: err.message,
    })
  }

  const statusCode = err.statusCode || 500
  if (statusCode >= 500) {
    console.error('[ServerError]', err)
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && env.nodeEnv === 'production'
        ? 'Internal server error.'
        : err.message || 'Internal server error.',
  })
}
