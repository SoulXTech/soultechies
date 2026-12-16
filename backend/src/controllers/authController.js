import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { adminLoginSchema } from '../validators/inquiryValidator.js'
import { asyncHandler } from '../middleware/errorHandler.js'

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a))
  const bufB = Buffer.from(String(b))
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = adminLoginSchema.parse(req.body)

  if (!env.adminPassword || !env.jwtSecret) {
    return res.status(503).json({
      success: false,
      message: 'Admin authentication is not configured on the server.',
    })
  }

  const emailMatch = safeEqual(email.toLowerCase(), env.adminEmail.toLowerCase())
  const passMatch = safeEqual(password, env.adminPassword)

  if (!emailMatch || !passMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    })
  }

  const token = jwt.sign(
    { role: 'admin', email: env.adminEmail },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  )

  return res.status(200).json({
    success: true,
    token,
    admin: { email: env.adminEmail, role: 'admin' },
  })
})

export const getAdminMe = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.admin,
  })
})
