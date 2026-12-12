// 薄 BFF（change: migrate-frontend-to-nextjs）：只做同源转发，不含任何业务逻辑。
// 上游不可达（连接拒绝/超时）统一转为 502，让浏览器侧 api.js 走 !res.ok 分支，
// 页面错误态语义与迁移前（fetch 抛 TypeError）对等。
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8080'

/** GET /api/hello：原样透传上游状态码与响应体（demo-api spec）。 */
export async function GET() {
  let upstream
  try {
    upstream = await fetch(`${BACKEND_URL}/api/hello`, { cache: 'no-store' })
  } catch {
    return Response.json({ error: 'backend unavailable' }, { status: 502 })
  }
  const body = await upstream.text()
  const contentType = upstream.headers.get('content-type') ?? 'application/json'
  return new Response(body, { status: upstream.status, headers: { 'content-type': contentType } })
}
