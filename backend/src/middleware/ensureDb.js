import { connectDB } from '../config/db.js'
import { env } from '../config/env.js'

export async function ensureDb(_req, res, next) {
  if (env.nodeEnv === 'test') {
    return next()
  }

  try {
    await connectDB(env.mongoUri, env.mongoDbName)
    return next()
  } catch (err) {
    console.error('[DatabaseMiddleware] Failed to connect:', err.message)
    return res.status(503).json({
      success: false,
      message: 'Database service temporarily unavailable.',
    })
  }
}
