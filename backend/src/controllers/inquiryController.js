import Inquiry from '../models/Inquiry.js'
import { sendInquiryEmails } from '../services/emailService.js'
import {
  createInquirySchema,
  listInquiriesQuerySchema,
  updateInquirySchema,
} from '../validators/inquiryValidator.js'
import { asyncHandler } from '../middleware/errorHandler.js'

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalizeServices({ services, selectedServices, projectType }) {
  const combined = [
    ...(Array.isArray(services) ? services : []),
    ...(Array.isArray(selectedServices) ? selectedServices : []),
    ...(projectType ? [projectType] : []),
  ]
    .map((item) => item.trim())
    .filter(Boolean)

  return [...new Set(combined)]
}

export const createInquiry = asyncHandler(async (req, res) => {
  const payload = createInquirySchema.parse(req.body)

  // Honeypot trap: silently succeed for bots without storing or emailing
  if (payload.website) {
    return res.status(201).json({
      success: true,
      message: 'Inquiry received successfully.',
    })
  }

  const normalizedServices = normalizeServices(payload)

  const inquiry = await Inquiry.create({
    name: payload.name,
    email: payload.email,
    services: normalizedServices,
    projectType: payload.projectType || normalizedServices[0] || '',
    message: payload.message,
    source: payload.source,
    metadata: {
      ip: req.ip || '',
      userAgent: req.get('user-agent') || '',
    },
  })

  const emailResult = await sendInquiryEmails(inquiry)

  if (emailResult.notificationSent || emailResult.autoReplySent) {
    inquiry.emailNotificationSent = emailResult.notificationSent
    inquiry.autoReplySent = emailResult.autoReplySent
    await inquiry.save()
  }

  return res.status(201).json({
    success: true,
    message: 'Project brief received successfully. We will get back to you within 24 hours.',
    data: {
      id: inquiry._id,
      name: inquiry.name,
      email: inquiry.email,
      services: inquiry.services,
      projectType: inquiry.projectType,
      source: inquiry.source,
      status: inquiry.status,
      createdAt: inquiry.createdAt,
      emailNotificationSent: inquiry.emailNotificationSent,
      autoReplySent: inquiry.autoReplySent,
    },
  })
})

export const getInquiries = asyncHandler(async (req, res) => {
  const query = listInquiriesQuerySchema.parse(req.query)
  const filter = {}

  if (query.status) filter.status = query.status
  if (query.source) filter.source = query.source
  if (query.search) {
    const safePattern = new RegExp(escapeRegex(query.search), 'i')
    filter.$or = [
      { name: safePattern },
      { email: safePattern },
      { message: safePattern },
      { projectType: safePattern },
      { services: safePattern },
    ]
  }

  const skip = (query.page - 1) * query.limit

  const [inquiries, total, statusCounts] = await Promise.all([
    Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Inquiry.countDocuments(filter),
    Inquiry.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ])

  const counts = { new: 0, in_review: 0, replied: 0, archived: 0 }
  for (const row of statusCounts) {
    if (row._id in counts) counts[row._id] = row.count
  }

  return res.status(200).json({
    success: true,
    data: inquiries,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
    counts,
  })
})

export const getInquiryById = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id).lean()
  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: 'Inquiry not found.',
    })
  }

  return res.status(200).json({
    success: true,
    data: inquiry,
  })
})

export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const updates = updateInquirySchema.parse(req.body)

  const inquiry = await Inquiry.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  ).lean()

  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: 'Inquiry not found.',
    })
  }

  return res.status(200).json({
    success: true,
    message: 'Inquiry updated successfully.',
    data: inquiry,
  })
})

export const deleteInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findByIdAndDelete(req.params.id).lean()
  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: 'Inquiry not found.',
    })
  }

  return res.status(200).json({
    success: true,
    message: 'Inquiry deleted successfully.',
  })
})
