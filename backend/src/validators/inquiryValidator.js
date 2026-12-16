import { z } from 'zod'

const trimmedString = (min, max) =>
  z.string().trim().min(min).max(max)

export const createInquirySchema = z.object({
  name: trimmedString(2, 120),
  email: z.string().trim().email('Please provide a valid email address').max(254),
  selectedServices: z.array(trimmedString(1, 100)).max(15).optional(),
  services: z.array(trimmedString(1, 100)).max(15).optional(),
  projectType: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().max(5000).optional().default(''),
  source: z.enum(['desktop', 'mobile', 'api']).optional().default('api'),
  // Optional honeypot field to catch automated spam bots
  website: z.string().max(200).optional().default(''),
})

export const updateInquirySchema = z
  .object({
    status: z.enum(['new', 'in_review', 'replied', 'archived']).optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => data.status !== undefined || data.notes !== undefined, {
    message: 'Provide at least status or notes to update.',
  })

export const listInquiriesQuerySchema = z.object({
  status: z.enum(['new', 'in_review', 'replied', 'archived']).optional(),
  source: z.enum(['desktop', 'mobile', 'api']).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
})
