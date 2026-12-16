import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    })
  }

  const token = authHeader.slice(7).trim()
  if (!token || !env.jwtSecret) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or unconfigured authentication token.',
    })
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret)
    req.admin = payload
    return next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Token expired or invalid.',
    })
  }
}
