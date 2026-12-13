// 规格 §7 + design D-4：薄 BFF /api/home/top-spots 的透传与超时语义。
// 超时用"永不 resolve 的 fetch + fake timers"，且必须 advanceTimersByTimeAsync 让微任务队列推进；
// 实现侧禁 AbortSignal.timeout（vitest fakeTimers.toFake 默认不含 AbortSignal，见 D-4）。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../app/api/home/top-spots/route'

const req = (qs = '') =>
  new Request(`http://localhost:3000/api/home/top-spots${qs}`)

function upstream({ status = 200, body = '[]', headers = {} as Record<string, string> }) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      status,
      headers: new Headers(headers),
      text: async () => body,
    }),
  )
  return vi.mocked(fetch)
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  delete process.env.BACKEND_URL
})

describe('GET /api/home/top-spots（薄 BFF）', () => {
  it('透传 limit 到后端，且请求为 cache: no-store（不缓存榜单）', async () => {
    const spy = upstream({ body: '[{"rank":1,"source":"auto","spot_id":"1","title":"t","views_7d":1}]' })
    const res = await GET(req('?limit=5'))
    expect(res.status).toBe(200)
    expect(spy).toHaveBeenCalledTimes(1)
    const [url, init] = spy.mock.calls[0] as [string, RequestInit]
    expect(String(url)).toContain('/api/home/top-spots?limit=5')
    expect(String(url)).toContain(':8080') // BACKEND_URL 未设 → 默认本地 8080
    expect(init.cache).toBe('no-store')
  })

  it('后端 422 原样透传状态与错误体（不吞成 200、不改写结构）', async () => {
    upstream({ status: 422, body: '{"error":"invalid_limit","detail":"limit must be 1..50"}' })
    const res = await GET(req('?limit=999'))
    expect(res.status).toBe(422)
    await expect(res.json()).resolves.toEqual({
      error: 'invalid_limit',
      detail: 'limit must be 1..50',
    })
  })

  it('透传 X-Cache 命中头，供上层观察缓存', async () => {
    upstream({ headers: { 'X-Cache': 'HIT' } })
    const res = await GET(req())
    expect(res.headers.get('x-cache')).toBe('HIT')
  })

  it('后端不可达 → 502 { error: "backend unavailable" }', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))
    const res = await GET(req())
    expect(res.status).toBe(502)
    await expect(res.json()).resolves.toEqual({ error: 'backend unavailable' })
  })

  it(
    '上游悬挂 → 3000ms 后 abort 并 502（不无限占用请求）',
    { timeout: 20000 },
    async () => {
      vi.useFakeTimers()
      vi.stubGlobal(
        'fetch',
        vi.fn(
          (_url: string, init: RequestInit) =>
            new Promise((_resolve, reject) => {
              init?.signal?.addEventListener('abort', () => reject(new TypeError('aborted')))
            }),
        ),
      )
      const pending = GET(req())
      await vi.advanceTimersByTimeAsync(2999)
      await expect(Promise.race([pending, 'pending'])).resolves.toBe('pending')
      await vi.advanceTimersByTimeAsync(2)
      const res = await pending
      expect(res.status).toBe(502)
      await expect(res.json()).resolves.toEqual({ error: 'backend unavailable' })
    },
  )
})
