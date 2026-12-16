import { describe, it, before, after, mock } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'test_jwt_secret_key_for_unit_tests'
process.env.ADMIN_EMAIL = 'soulte3hies@gmail.com'
process.env.ADMIN_PASSWORD = 'test_admin_password'
process.env.GMAIL_APP_PASSWORD = ''

const { default: vercelHandler } = await import('../api/index.js')
const Inquiry = (await import('../src/models/Inquiry.js')).default

let server
let baseUrl

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })
  const body = await res.json().catch(() => ({}))
  return { status: res.status, body }
}

describe('Soultechies Backend API', () => {
  before(async () => {
    assert.equal(typeof vercelHandler, 'function')
    server = http.createServer(vercelHandler)
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const addr = server.address()
    baseUrl = `http://127.0.0.1:${addr.port}`
  })

  after(async () => {
    mock.restoreAll()
    if (server) {
      await new Promise((resolve) => server.close(resolve))
    }
  })

  it('GET /api/health returns service status', async () => {
    const { status, body } = await request('/api/health')
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.service, 'soultechies-backend')
  })

  it('POST /api/inquiries validates required fields', async () => {
    const { status, body } = await request('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify({ name: 'A', email: 'not-an-email' }),
    })
    assert.equal(status, 400)
    assert.equal(body.success, false)
    assert.ok(Array.isArray(body.errors))
    assert.ok(body.errors.length >= 2)
  })

  it('POST /api/inquiries accepts desktop payload and normalizes services', async () => {
    const createMock = mock.method(Inquiry, 'create', async (doc) => ({
      _id: '65f000000000000000000001',
      ...doc,
      status: 'new',
      createdAt: new Date('2026-12-16T08:00:00.000Z'),
      emailNotificationSent: false,
      autoReplySent: false,
      save: async () => {},
    }))

    const { status, body } = await request('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alex Mercer',
        email: 'alex@example.com',
        selectedServices: ['3D Web Experiences', 'AI & Automation'],
        message: 'Need a 3D product showcase.',
        source: 'desktop',
      }),
    })

    assert.equal(status, 201)
    assert.equal(body.success, true)
    assert.deepEqual(body.data.services, ['3D Web Experiences', 'AI & Automation'])
    assert.equal(body.data.source, 'desktop')
    assert.equal(createMock.mock.callCount(), 1)
    createMock.mock.restore()
  })

  it('POST /api/inquiries accepts mobile payload with projectType', async () => {
    const createMock = mock.method(Inquiry, 'create', async (doc) => ({
      _id: '65f000000000000000000002',
      ...doc,
      status: 'new',
      createdAt: new Date('2026-12-16T08:00:00.000Z'),
      emailNotificationSent: false,
      autoReplySent: false,
      save: async () => {},
    }))

    const { status, body } = await request('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Priya Sen',
        email: 'priya@example.com',
        projectType: 'Mobile App',
        message: 'iOS and Android fintech app.',
        source: 'mobile',
      }),
    })

    assert.equal(status, 201)
    assert.equal(body.success, true)
    assert.deepEqual(body.data.services, ['Mobile App'])
    assert.equal(body.data.projectType, 'Mobile App')
    assert.equal(body.data.source, 'mobile')
    createMock.mock.restore()
  })

  it('POST /api/inquiries silently ignores honeypot submissions', async () => {
    const createMock = mock.method(Inquiry, 'create', async () => {
      throw new Error('Should not create inquiry for honeypot bot')
    })

    const { status, body } = await request('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Spam Bot',
        email: 'bot@example.com',
        message: 'Buy crypto now',
        website: 'https://spam.example.com',
      }),
    })

    assert.equal(status, 201)
    assert.equal(body.success, true)
    assert.equal(createMock.mock.callCount(), 0)
    createMock.mock.restore()
  })

  it('protects admin inquiry routes and authenticates admin login', async () => {
    const unauth = await request('/api/inquiries')
    assert.equal(unauth.status, 401)

    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'soulte3hies@gmail.com',
        password: 'wrong-password',
      }),
    })
    assert.equal(badLogin.status, 401)

    const goodLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'soulte3hies@gmail.com',
        password: 'test_admin_password',
      }),
    })
    assert.equal(goodLogin.status, 200)
    assert.equal(goodLogin.body.success, true)
    assert.ok(goodLogin.body.token)

    const me = await request('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${goodLogin.body.token}`,
      },
    })
    assert.equal(me.status, 200)
    assert.equal(me.body.admin.email, 'soulte3hies@gmail.com')
  })
})
