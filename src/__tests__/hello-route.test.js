import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../app/api/hello/route.js'

// 薄 BFF（migrate-frontend-to-nextjs）：透传上游状态与响应体；上游不可达转 502
describe('GET /api/hello (thin BFF)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function mockUpstream({ status, body, contentType = 'application/json' }) {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status,
        headers: new Headers({ 'content-type': contentType }),
        text: async () => body,
      }),
    )
  }

  it('passes through the upstream 200 response body', async () => {
    mockUpstream({ status: 200, body: '{"message":"Hello from Spring Boot 4.2 backend"}' })
    const res = await GET()
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('application/json')
    await expect(res.json()).resolves.toEqual({ message: 'Hello from Spring Boot 4.2 backend' })
  })

  it('passes through non-2xx upstream status unchanged', async () => {
    mockUpstream({ status: 404, body: '{"error":"not found"}' })
    const res = await GET()
    expect(res.status).toBe(404)
  })

  it('returns 502 when the backend is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))
    const res = await GET()
    expect(res.status).toBe(502)
    await expect(res.json()).resolves.toEqual({ error: 'backend unavailable' })
  })
})
