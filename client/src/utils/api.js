const API_BASE_URL = import.meta.env.PROD
  ? 'https://soultechies-611a.vercel.app'
  : ''

async function requestJson(path, options = {}) {
  const { token, headers = {}, ...rest } = options

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...rest,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok || data.success === false) {
    const firstFieldError = data?.errors?.[0]?.message
    const err = new Error(firstFieldError || data?.message || 'Request failed. Please try again.')
    err.status = response.status
    throw err
  }

  return data
}

export function submitInquiry(payload) {
  return requestJson('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function adminLogin(email, password) {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function fetchAdminMe(token) {
  return requestJson('/api/auth/me', { token })
}

export function fetchInquiries(token, params = {}) {
  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value))
    }
  }
  const qs = searchParams.toString()
  return requestJson(`/api/inquiries${qs ? `?${qs}` : ''}`, { token })
}

export function updateInquiry(token, id, updates) {
  return requestJson(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(updates),
  })
}

export function deleteInquiry(token, id) {
  return requestJson(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  })
}
