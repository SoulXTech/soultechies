import { Router } from 'express'
import {
  createInquiry,
  deleteInquiry,
  getInquiries,
  getInquiryById,
  updateInquiryStatus,
} from '../controllers/inquiryController.js'
import { requireAdmin } from '../middleware/auth.js'
import { inquiryLimiter } from '../middleware/rateLimiter.js'

const router = Router()

// Public submission endpoint (used by both Desktop & Mobile client forms)
router.post('/', inquiryLimiter, createInquiry)

// Protected Admin endpoints for managing inquiries
router.get('/', requireAdmin, getInquiries)
router.get('/:id', requireAdmin, getInquiryById)
router.patch('/:id', requireAdmin, updateInquiryStatus)
router.delete('/:id', requireAdmin, deleteInquiry)

export default router
