import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Inbox,
  LogOut,
  Mail,
  Monitor,
  RefreshCw,
  Search,
  Send,
  Shield,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  adminLogin,
  deleteInquiry,
  fetchAdminMe,
  fetchInquiries,
  updateInquiry,
} from '../../utils/api'

const TOKEN_STORAGE_KEY = 'soultechies_admin_token'

const STATUS_META = {
  new: {
    label: 'New',
    bg: 'rgba(168, 85, 247, 0.16)',
    border: 'rgba(192, 132, 252, 0.45)',
    text: '#e9d5ff',
    dot: '#c084fc',
  },
  in_review: {
    label: 'In Review',
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.42)',
    text: '#bae6fd',
    dot: '#38bdf8',
  },
  replied: {
    label: 'Replied',
    bg: 'rgba(34, 197, 94, 0.14)',
    border: 'rgba(74, 222, 128, 0.42)',
    text: '#bbf7d0',
    dot: '#4ade80',
  },
  archived: {
    label: 'Archived',
    bg: 'rgba(148, 163, 184, 0.12)',
    border: 'rgba(148, 163, 184, 0.3)',
    text: '#cbd5e1',
    dot: '#94a3b8',
  },
}

const SOURCE_OPTIONS = [
  { value: '', label: 'All Sources' },
  { value: 'desktop', label: 'Desktop' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'api', label: 'API' },
]

function formatDateTime(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatRelativeTime(isoString) {
  if (!isoString) return ''
  const diffMs = Date.now() - new Date(isoString).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return formatDateTime(isoString)
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.new
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase"
      style={{
        backgroundColor: meta.bg,
        border: `1px solid ${meta.border}`,
        color: meta.text,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: meta.dot }}
      />
      {meta.label}
    </span>
  )
}

function SourceBadge({ source }) {
  const Icon = source === 'mobile' ? Smartphone : source === 'desktop' ? Monitor : Sparkles
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/5 border border-white/10 text-white/70 uppercase tracking-wider">
      <Icon size={11} />
      {source || 'api'}
    </span>
  )
}

function AdminLoginView({ onSuccess, onNavigateHome }) {
  const [email, setEmail] = useState('soulte3hies@gmail.com')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')

    try {
      const res = await adminLogin(email, password)
      onSuccess(res.token, res.admin)
    } catch (err) {
      setError(err.message || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#03040b] text-white flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full blur-3xl opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(168,85,247,0.35) 0%, rgba(99,102,241,0.12) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#080912]/95 border border-purple-500/25 p-7 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Soultechies" className="h-7 w-auto" />
            <div>
              <div className="text-[11px] tracking-[0.2em] uppercase text-purple-300/80 font-semibold">
                Soultechies
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Admin Console
              </h1>
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-400/30 flex items-center justify-center text-purple-300">
            <Shield size={18} />
          </div>
        </div>

        <p className="text-sm text-white/60 mb-6 leading-relaxed">
          Sign in to review incoming project briefs, update request statuses, and manage client notes.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold tracking-wider uppercase text-white/60 mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="soulte3hies@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0d0f1c] border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold tracking-wider uppercase text-white/60 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#0d0f1c] border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-purple-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm text-white cursor-pointer transition disabled:opacity-60"
            style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 55%, #a855f7 100%)',
            }}
          >
            {loading ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/50">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-white/70 hover:text-white cursor-pointer"
          >
            <ArrowLeft size={14} />
            Back to Website
          </button>
          <span>JWT Protected</span>
        </div>
      </div>
    </div>
  )
}

function InquiryDetailPane({
  inquiry,
  onUpdate,
  onDelete,
  isSaving,
  isDeleting,
}) {
  const [notes, setNotes] = useState('')
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saveNotice, setSaveNotice] = useState('')

  useEffect(() => {
    setNotes(inquiry?.notes || '')
    setConfirmDelete(false)
    setSaveNotice('')
  }, [inquiry?._id, inquiry?.notes])

  if (!inquiry) {
    return (
      <div className="h-full min-h-[420px] rounded-2xl bg-[#080912] border border-white/10 flex flex-col items-center justify-center p-8 text-center">
        <Inbox size={38} className="text-purple-400/60 mb-3" />
        <h3 className="text-base font-semibold text-white mb-1">
          Select a Request to View Details
        </h3>
        <p className="text-sm text-white/50 max-w-sm">
          Choose any inquiry from the list to inspect the full brief, service scope, email delivery status, and internal notes.
        </p>
      </div>
    )
  }

  const servicesList =
    inquiry.services && inquiry.services.length > 0
      ? inquiry.services
      : inquiry.projectType
        ? [inquiry.projectType]
        : []

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(inquiry.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 1800)
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  }

  const handleStatusChange = async (newStatus) => {
    if (newStatus === inquiry.status || isSaving) return
    const ok = await onUpdate(inquiry._id, { status: newStatus })
    if (ok) {
      setSaveNotice(`Status updated to "${STATUS_META[newStatus]?.label || newStatus}"`)
      setTimeout(() => setSaveNotice(''), 2500)
    }
  }

  const handleSaveNotes = async () => {
    if (isSaving) return
    const ok = await onUpdate(inquiry._id, { notes })
    if (ok) {
      setSaveNotice('Internal notes saved')
      setTimeout(() => setSaveNotice(''), 2500)
    }
  }

  return (
    <div className="rounded-2xl bg-[#080912] border border-white/10 p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/10">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-white break-words">
              {inquiry.name}
            </h2>
            <StatusBadge status={inquiry.status} />
            <SourceBadge source={inquiry.source} />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm text-purple-300">
            <a
              href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: Your Soultechies Project Inquiry`)}`}
              className="hover:underline inline-flex items-center gap-1.5 break-all"
            >
              <Mail size={14} />
              {inquiry.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-white/75 cursor-pointer"
            >
              {copiedEmail ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              {copiedEmail ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/45 pt-1">
            <span className="inline-flex items-center gap-1">
              <Clock size={12} />
              Submitted: {formatDateTime(inquiry.createdAt)}
            </span>
            <span>ID: {inquiry._id}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <a
            href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: Your Soultechies Project Inquiry`)}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition"
          >
            <Send size={13} />
            Reply via Email
          </a>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 cursor-pointer transition"
            >
              <Trash2 size={13} />
              Delete
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => onDelete(inquiry._id)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-2 rounded-xl text-xs bg-white/5 hover:bg-white/10 text-white/70 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Status Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold tracking-wider uppercase text-white/50">
            Request Status
          </span>
          {saveNotice && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
              <CheckCircle2 size={13} />
              {saveNotice}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(STATUS_META).map(([key, meta]) => {
            const active = inquiry.status === key
            return (
              <button
                key={key}
                type="button"
                disabled={isSaving}
                onClick={() => handleStatusChange(key)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: active ? meta.bg : 'rgba(255,255,255,0.04)',
                  border: active ? `1px solid ${meta.border}` : '1px solid rgba(255,255,255,0.1)',
                  color: active ? meta.text : 'rgba(255,255,255,0.65)',
                }}
              >
                {meta.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Services / Scope */}
      <div>
        <div className="text-[11px] font-semibold tracking-wider uppercase text-white/50 mb-2">
          Requested Scope / Project Type
        </div>
        {servicesList.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {servicesList.map((service) => (
              <span
                key={service}
                className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/15 border border-purple-400/30 text-purple-200"
              >
                {service}
              </span>
            ))}
          </div>
        ) : (
          <div className="text-sm text-white/45">No specific service selected.</div>
        )}
      </div>

      {/* Project Brief / Message */}
      <div>
        <div className="text-[11px] font-semibold tracking-wider uppercase text-white/50 mb-2">
          Project Brief / Message
        </div>
        <div className="rounded-xl bg-[#0d0f1c] border border-white/10 p-4 text-sm text-white/90 leading-relaxed whitespace-pre-wrap break-words min-h-[96px]">
          {inquiry.message ? inquiry.message : <span className="text-white/40 italic">No message provided.</span>}
        </div>
      </div>

      {/* Internal Admin Notes */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-semibold tracking-wider uppercase text-white/50">
            Internal Admin Notes
          </label>
          <button
            type="button"
            disabled={isSaving || notes === (inquiry.notes || '')}
            onClick={handleSaveNotes}
            className="px-3 py-1 rounded-lg text-xs font-semibold bg-white text-black hover:bg-white/90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
          >
            {isSaving ? 'Saving...' : 'Save Notes'}
          </button>
        </div>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add follow-up notes, budget estimates, meeting dates..."
          className="w-full rounded-xl bg-[#0d0f1c] border border-white/10 p-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-purple-400 resize-y"
        />
      </div>

      {/* Delivery & Request Metadata */}
      <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-1.5">
          <div className="text-white/45 uppercase tracking-wider text-[10px] font-semibold">
            Email Dispatch
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/70">Admin Notification</span>
            <span className={inquiry.emailNotificationSent ? 'text-emerald-400 font-semibold' : 'text-amber-300'}>
              {inquiry.emailNotificationSent ? 'Sent' : 'Not Sent'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/70">Client Auto-Reply</span>
            <span className={inquiry.autoReplySent ? 'text-emerald-400 font-semibold' : 'text-amber-300'}>
              {inquiry.autoReplySent ? 'Sent' : 'Not Sent'}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-1.5">
          <div className="text-white/45 uppercase tracking-wider text-[10px] font-semibold">
            Technical Metadata
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-white/70">Client IP</span>
            <span className="text-white/90 font-mono truncate">{inquiry.metadata?.ip || '—'}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-white/70">Updated</span>
            <span className="text-white/90">{formatDateTime(inquiry.updatedAt)}</span>
          </div>
          <div className="text-white/45 text-[11px] truncate" title={inquiry.metadata?.userAgent || ''}>
            UA: {inquiry.metadata?.userAgent || '—'}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminPage({ onNavigateHome }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '')
  const [adminUser, setAdminUser] = useState(null)
  const [authChecking, setAuthChecking] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)))

  const [inquiries, setInquiries] = useState([])
  const [counts, setCounts] = useState({ new: 0, in_review: 0, replied: 0, archived: 0 })
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 })

  const [statusFilter, setStatusFilter] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)

  const [selectedId, setSelectedId] = useState(null)
  const [loadingList, setLoadingList] = useState(false)
  const [listError, setListError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
    setAdminUser(null)
    setInquiries([])
    setSelectedId(null)
  }, [])

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  // Verify existing token on mount
  useEffect(() => {
    if (!token) {
      setAuthChecking(false)
      return
    }

    let cancelled = false
    setAuthChecking(true)
    fetchAdminMe(token)
      .then((res) => {
        if (!cancelled) {
          setAdminUser(res.admin)
        }
      })
      .catch(() => {
        if (!cancelled) {
          handleLogout()
        }
      })
      .finally(() => {
        if (!cancelled) setAuthChecking(false)
      })

    return () => {
      cancelled = true
    }
  }, [token, handleLogout])

  const loadInquiries = useCallback(async () => {
    if (!token || !adminUser) return
    setLoadingList(true)
    setListError('')

    try {
      const res = await fetchInquiries(token, {
        status: statusFilter,
        source: sourceFilter,
        search: debouncedSearch,
        page,
        limit: 15,
      })

      const items = res.data || []
      setInquiries(items)
      setCounts(res.counts || { new: 0, in_review: 0, replied: 0, archived: 0 })
      setPagination(res.pagination || { page: 1, limit: 15, total: items.length, totalPages: 1 })

      setSelectedId((prev) => {
        if (prev && items.some((item) => item._id === prev)) return prev
        return items[0]?._id || null
      })
    } catch (err) {
      if (err.status === 401) {
        handleLogout()
      } else {
        setListError(err.message || 'Failed to load inquiries.')
      }
    } finally {
      setLoadingList(false)
    }
  }, [token, adminUser, statusFilter, sourceFilter, debouncedSearch, page, handleLogout])

  useEffect(() => {
    loadInquiries()
  }, [loadInquiries])

  const handleLoginSuccess = (newToken, admin) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken)
    setToken(newToken)
    setAdminUser(admin)
  }

  const handleUpdateInquiry = async (id, updates) => {
    setIsSaving(true)
    setListError('')
    try {
      const res = await updateInquiry(token, id, updates)
      const updated = res.data
      setInquiries((prev) => prev.map((item) => (item._id === id ? updated : item)))
      // Refresh counts when status changes
      if (updates.status !== undefined) {
        await loadInquiries()
      }
      return true
    } catch (err) {
      if (err.status === 401) handleLogout()
      else setListError(err.message || 'Failed to update inquiry.')
      return false
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteInquiry = async (id) => {
    setIsDeleting(true)
    setListError('')
    try {
      await deleteInquiry(token, id)
      setSelectedId(null)
      await loadInquiries()
    } catch (err) {
      if (err.status === 401) handleLogout()
      else setListError(err.message || 'Failed to delete inquiry.')
    } finally {
      setIsDeleting(false)
    }
  }

  const totalAll = useMemo(
    () => counts.new + counts.in_review + counts.replied + counts.archived,
    [counts]
  )

  const selectedInquiry = useMemo(
    () => inquiries.find((item) => item._id === selectedId) || null,
    [inquiries, selectedId]
  )

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#03040b] text-white flex items-center justify-center text-sm text-white/70">
        Verifying admin session...
      </div>
    )
  }

  if (!token || !adminUser) {
    return <AdminLoginView onSuccess={handleLoginSuccess} onNavigateHome={onNavigateHome} />
  }

  const statCards = [
    { key: '', label: 'All Requests', count: totalAll, accent: 'border-white/15 text-white' },
    { key: 'new', label: 'New', count: counts.new, accent: 'border-purple-500/35 text-purple-200' },
    { key: 'in_review', label: 'In Review', count: counts.in_review, accent: 'border-sky-500/35 text-sky-200' },
    { key: 'replied', label: 'Replied', count: counts.replied, accent: 'border-emerald-500/35 text-emerald-200' },
    { key: 'archived', label: 'Archived', count: counts.archived, accent: 'border-slate-500/35 text-slate-300' },
  ]

  return (
    <div className="min-h-screen w-full bg-[#03040b] text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#03040b]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Soultechies" className="h-6 w-auto" />
            <div>
              <span className="font-bold tracking-tight text-base">SOULTECHIES</span>
              <span className="ml-2 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-widest bg-purple-500/15 border border-purple-400/30 text-purple-300">
                Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden md:inline-block text-xs text-white/50">
              {adminUser.email}
            </span>
            <button
              type="button"
              onClick={loadInquiries}
              disabled={loadingList}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-white/85 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={13} className={loadingList ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-white/85 cursor-pointer"
            >
              <ArrowLeft size={13} />
              <span className="hidden sm:inline">View Site</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-200 cursor-pointer"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {statCards.map((card) => {
            const active = statusFilter === card.key
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => {
                  setStatusFilter(card.key)
                  setPage(1)
                }}
                className={`text-left rounded-2xl p-4 bg-[#080912] border transition cursor-pointer ${card.accent} ${
                  active ? 'ring-2 ring-purple-500/60 bg-[#0d0f1d]' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">
                  {card.label}
                </div>
                <div className="text-2xl font-bold mt-1">{card.count}</div>
              </button>
            )
          })}
        </section>

        {/* Search & Filters */}
        <section className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by client name, email, service, or brief..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#080912] border border-white/10 text-sm text-white placeholder-white/35 focus:outline-none focus:border-purple-400"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value)
              setPage(1)
            }}
            className="px-3.5 py-2.5 rounded-xl bg-[#080912] border border-white/10 text-sm text-white focus:outline-none focus:border-purple-400"
          >
            {SOURCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#080912]">
                {opt.label}
              </option>
            ))}
          </select>
        </section>

        {listError && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-sm"
          >
            {listError}
          </div>
        )}

        {/* Master-Detail Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Request List */}
          <div className="lg:col-span-5 space-y-3">
            {loadingList && inquiries.length === 0 ? (
              <div className="rounded-2xl bg-[#080912] border border-white/10 p-8 text-center text-sm text-white/50">
                Loading requests...
              </div>
            ) : inquiries.length === 0 ? (
              <div className="rounded-2xl bg-[#080912] border border-white/10 p-8 text-center">
                <Inbox size={32} className="mx-auto text-white/30 mb-2" />
                <div className="text-sm font-medium text-white/80">No requests found</div>
                <div className="text-xs text-white/45 mt-1">
                  Try clearing your filters or wait for new client inquiries.
                </div>
              </div>
            ) : (
              inquiries.map((item) => {
                const isSelected = item._id === selectedId
                const previewScope =
                  item.services && item.services.length > 0
                    ? item.services.join(', ')
                    : item.projectType || 'General Inquiry'

                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => setSelectedId(item._id)}
                    className={`w-full text-left rounded-2xl p-4 border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#101124] border-purple-400/60 shadow-lg shadow-purple-950/30'
                        : 'bg-[#080912] border-white/10 hover:border-white/25 hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-white/50 truncate">
                          {item.email}
                        </div>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    <div className="text-xs text-purple-300/90 truncate mb-1.5">
                      {previewScope}
                    </div>

                    <p className="text-xs text-white/60 line-clamp-2 mb-2.5 leading-relaxed">
                      {item.message || 'No brief message provided.'}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-white/40">
                      <SourceBadge source={item.source} />
                      <span>{formatRelativeTime(item.createdAt)}</span>
                    </div>
                  </button>
                )
              })
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-white/60">
                <span>
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 disabled:opacity-40 cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Detail View */}
          <div className="lg:col-span-7 lg:sticky lg:top-22">
            <InquiryDetailPane
              inquiry={selectedInquiry}
              onUpdate={handleUpdateInquiry}
              onDelete={handleDeleteInquiry}
              isSaving={isSaving}
              isDeleting={isDeleting}
            />
          </div>
        </section>
      </main>
    </div>
  )
}
