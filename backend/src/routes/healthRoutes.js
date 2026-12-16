import { Router } from 'express'
import { connectDB, getDbStatus } from '../config/db.js'
import { env } from '../config/env.js'

const router = Router()

router.get('/', async (_req, res) => {
  if (env.nodeEnv !== 'test' && env.mongoUri) {
    try {
      await connectDB(env.mongoUri, env.mongoDbName)
    } catch (err) {
      return res.status(503).json({
        success: false,
        service: 'soultechies-backend',
        environment: env.nodeEnv,
        database: getDbStatus(),
        databaseError: env.nodeEnv === 'production' ? 'connection_failed' : err.message,
        emailConfigured: Boolean(env.emailUser && env.gmailAppPassword),
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      })
    }
  }

  return res.status(200).json({
    success: true,
    service: 'soultechies-backend',
    environment: env.nodeEnv,
    database: getDbStatus(),
    emailConfigured: Boolean(env.emailUser && env.gmailAppPassword),
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  })
})

export default router
