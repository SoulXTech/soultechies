import { Router } from 'express'
import { adminLogin, getAdminMe } from '../controllers/authController.js'
import { requireAdmin } from '../middleware/auth.js'
import { authLimiter } from '../middleware/rateLimiter.js'

const router = Router()

router.post('/login', authLimiter, adminLogin)
router.get('/me', requireAdmin, getAdminMe)

export default router
