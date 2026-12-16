import mongoose from 'mongoose'

const inquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    services: {
      type: [String],
      default: [],
    },
    projectType: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    message: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },
    source: {
      type: String,
      enum: ['desktop', 'mobile', 'api'],
      default: 'api',
    },
    status: {
      type: String,
      enum: ['new', 'in_review', 'replied', 'archived'],
      default: 'new',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    emailNotificationSent: {
      type: Boolean,
      default: false,
    },
    autoReplySent: {
      type: Boolean,
      default: false,
    },
    metadata: {
      ip: { type: String, default: '' },
      userAgent: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
)

inquirySchema.index({ createdAt: -1 })
inquirySchema.index({ status: 1, createdAt: -1 })
inquirySchema.index({ email: 1 })

const Inquiry = mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema)

export default Inquiry
