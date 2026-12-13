// add-homepage-top-spots 规格 §7：薄 BFF —— 只做转发，不加业务逻辑（migrate-frontend-to-nextjs 约束）。
// 上游状态码与响应体原样透传（422 的错误结构要能被前端区分）；上游不可达/超时统一 502。
// 超时用 AbortController + setTimeout，不用 AbortSignal.timeout：vitest 的 fakeTimers 默认不 fake
// AbortSignal，超时分支将不可测（design D-4）。

/** 上游基址：本地默认 8080，部署由 BACKEND_URL 注入（与 /api/hello 同一约定）。 */
function backendUrl(): string {
  return process.env.BACKEND_URL ?? 'http://localhost:8080'
}

const UPSTREAM_PATH = '/api/home/top-spots'
const TIMEOUT_MS = 3000

export async function GET(request: Request) {
  const search = new URL(request.url).search
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${backendUrl()}${UPSTREAM_PATH}${search}`, {
      cache: 'no-store', // 榜单按分钟变化，不在边缘/内存里缓存
      signal: controller.signal,
    })
    const body = await res.text()
    const headers = new Headers({
      'content-type': res.headers.get('content-type') ?? 'application/json',
    })
    const cacheState = res.headers.get('x-cache')
    if (cacheState) headers.set('x-cache', cacheState) // 透传缓存命中态，供联调与观察
    return new Response(body, { status: res.status, headers })
  } catch {
    return new Response(JSON.stringify({ error: 'backend unavailable' }), {
      status: 502,
      headers: { 'content-type': 'application/json' },
    })
  } finally {
    clearTimeout(timer)
  }
}
