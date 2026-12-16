import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { env, getAllowedOrigins } from './config/env.js'
import { apiLimiter } from './middleware/rateLimiter.js'
import { ensureDb } from './middleware/ensureDb.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import healthRoutes from './routes/healthRoutes.js'
import authRoutes from './routes/authRoutes.js'
import inquiryRoutes from './routes/inquiryRoutes.js'

export function createApp() {
  const app = express()
  const allowedOrigins = getAllowedOrigins()

  app.set('trust proxy', 1)
  app.use(helmet())

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true)
        if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        if (
          env.nodeEnv !== 'production' &&
          /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
        ) {
          return callback(null, true)
        }
        return callback(new Error('Origin not allowed by CORS'))
      },
      credentials: true,
    })
  )

  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'))
  }

  app.use(express.json({ limit: '50kb' }))
  app.use(express.urlencoded({ extended: false, limit: '50kb' }))

  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Soultechies API is running',
      health: '/api/health',
    })
  })

  app.use('/api', apiLimiter)
  app.use('/api/health', healthRoutes)
  app.use('/api/auth', authRoutes)
  app.use('/api/inquiries', ensureDb, inquiryRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

export default createApp()
