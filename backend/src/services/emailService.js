import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

let transporter = null
let warnedMissingPassword = false

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getTransporter() {
  if (!env.emailUser || !env.gmailAppPassword) {
    if (!warnedMissingPassword) {
      console.warn(
        '[EmailService] GMAIL_APP_PASSWORD is not set. Inquiries will be saved to MongoDB without sending email.'
      )
      warnedMissingPassword = true
    }
    return null
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: env.emailUser,
        pass: env.gmailAppPassword,
      },
    })
  }

  return transporter
}

function buildAdminNotificationEmail(inquiry) {
  const servicesList =
    inquiry.services && inquiry.services.length > 0
      ? inquiry.services.join(', ')
      : inquiry.projectType || 'Not specified'

  const safeName = escapeHtml(inquiry.name)
  const safeEmail = escapeHtml(inquiry.email)
  const safeServices = escapeHtml(servicesList)
  const safeSource = escapeHtml(inquiry.source)
  const safeMessage = escapeHtml(inquiry.message || 'No additional brief provided.')
  const submittedAt = new Date(inquiry.createdAt || Date.now()).toUTCString()

  return {
    from: `"Soultechies Inquiry Bot" <${env.emailUser}>`,
    to: env.emailTo,
    replyTo: inquiry.email,
    subject: `[Soultechies] New Project Inquiry from ${inquiry.name}`,
    text: [
      `New Project Inquiry (${inquiry.source})`,
      `----------------------------------------`,
      `Name: ${inquiry.name}`,
      `Email: ${inquiry.email}`,
      `Scope / Type: ${servicesList}`,
      `Submitted: ${submittedAt}`,
      `Inquiry ID: ${inquiry._id}`,
      ``,
      `Project Brief:`,
      `${inquiry.message || 'No additional brief provided.'}`,
    ].join('\n'),
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background: #070812; color: #f8fafc; padding: 32px; border-radius: 14px; max-width: 620px; margin: 0 auto; border: 1px solid #27273f;">
        <div style="margin-bottom: 20px; border-bottom: 1px solid #1e1e36; padding-bottom: 14px;">
          <div style="font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #c084fc; font-weight: 700;">
            SOULTECHIES • NEW PROJECT BRIEF
          </div>
          <h2 style="margin: 6px 0 0; font-size: 22px; color: #ffffff;">${safeName} reached out</h2>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
          <tr>
            <td style="padding: 8px 0; color: #94a3b8; width: 130px;">Client Name</td>
            <td style="padding: 8px 0; color: #ffffff; font-weight: 600;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Client Email</td>
            <td style="padding: 8px 0;"><a href="mailto:${safeEmail}" style="color: #c084fc; text-decoration: none;">${safeEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Scope / Type</td>
            <td style="padding: 8px 0; color: #e2e8f0;">${safeServices}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Source Form</td>
            <td style="padding: 8px 0; color: #e2e8f0; text-transform: uppercase;">${safeSource}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Submitted At</td>
            <td style="padding: 8px 0; color: #cbd5e1;">${escapeHtml(submittedAt)}</td>
          </tr>
        </table>

        <div style="background: #0d0f1f; border: 1px solid #252544; border-radius: 10px; padding: 16px;">
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: #94a3b8; margin-bottom: 8px;">Project Brief</div>
          <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; color: #f1f5f9;">${safeMessage}</p>
        </div>

        <div style="margin-top: 20px; font-size: 12px; color: #64748b;">
          Inquiry ID: ${escapeHtml(String(inquiry._id || ''))} • Reply directly to this email to respond to ${safeName}.
        </div>
      </div>
    `,
  }
}

function buildClientAutoReplyEmail(inquiry) {
  const safeName = escapeHtml(inquiry.name)
  const servicesList =
    inquiry.services && inquiry.services.length > 0
      ? inquiry.services.join(', ')
      : inquiry.projectType || 'Custom Software Engineering'

  return {
    from: `"Soultechies" <${env.emailUser}>`,
    to: inquiry.email,
    replyTo: env.emailTo,
    subject: 'We received your project brief — Soultechies',
    text: [
      `Hi ${inquiry.name},`,
      ``,
      `Thank you for reaching out to Soultechies! We have received your inquiry regarding ${servicesList}.`,
      `Our engineering team is reviewing your brief and will get back to you within 24 hours.`,
      ``,
      `Best regards,`,
      `Soultechies Team`,
      `Kolkata, India`,
    ].join('\n'),
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background: #070812; color: #f8fafc; padding: 32px; border-radius: 14px; max-width: 580px; margin: 0 auto; border: 1px solid #27273f;">
        <div style="font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #c084fc; font-weight: 700; margin-bottom: 8px;">
          SOULTECHIES
        </div>
        <h2 style="margin: 0 0 14px; font-size: 22px; color: #ffffff;">Project Brief Received, ${safeName}.</h2>
        <p style="margin: 0 0 14px; color: #cbd5e1; line-height: 1.65;">
          Thank you for connecting with Soultechies. We have logged your request for
          <strong style="color: #ffffff;">${escapeHtml(servicesList)}</strong>.
        </p>
        <p style="margin: 0 0 22px; color: #cbd5e1; line-height: 1.65;">
          Our team is reviewing your requirements and will reply to you within 24 hours.
        </p>
        <div style="border-top: 1px solid #1e1e36; padding-top: 14px; font-size: 12px; color: #94a3b8;">
          Architected &amp; Engineered with Soul in Kolkata • <a href="mailto:${escapeHtml(env.emailTo)}" style="color: #c084fc; text-decoration: none;">${escapeHtml(env.emailTo)}</a>
        </div>
      </div>
    `,
  }
}

export async function sendInquiryEmails(inquiry) {
  const mailer = getTransporter()
  if (!mailer) {
    return { notificationSent: false, autoReplySent: false, skipped: true }
  }

  const tasks = [mailer.sendMail(buildAdminNotificationEmail(inquiry))]
  if (env.sendClientAutoreply) {
    tasks.push(mailer.sendMail(buildClientAutoReplyEmail(inquiry)))
  }

  const results = await Promise.allSettled(tasks)
  const notificationSent = results[0]?.status === 'fulfilled'
  const autoReplySent = env.sendClientAutoreply
    ? results[1]?.status === 'fulfilled'
    : false

  if (!notificationSent && results[0]?.status === 'rejected') {
    console.error('[EmailService] Admin notification failed:', results[0].reason?.message || results[0].reason)
  }
  if (env.sendClientAutoreply && !autoReplySent && results[1]?.status === 'rejected') {
    console.error('[EmailService] Client auto-reply failed:', results[1].reason?.message || results[1].reason)
  }

  return { notificationSent, autoReplySent, skipped: false }
}

export function resetEmailTransporter() {
  transporter = null
  warnedMissingPassword = false
}
