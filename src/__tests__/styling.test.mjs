// @vitest-environment node
// frontend-styling-stack spec：统一样式管线（Tailwind v4 CSS-first 三要素 + 构建产物含 utility CSS）
// + 首页 HTML 直出的产物/运行时层断言。
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Next 16（Turbopack）CSS 产物在 .next/static/chunks/*.css（webpack 时代是 .next/static/css/），故递归收集。
const findCss = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? findCss(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
  )

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url)))) // frontend/

// 端口固定且避开 3000/8080：本文件只服务自己，起停都在文件内闭环。
const PORT = 3113
const BASE = `http://127.0.0.1:${PORT}`

describe('Tailwind v4 样式管线（CSS-first 三要素）', () => {
  it('postcss.config.mjs 存在且注册 @tailwindcss/postcss', () => {
    const file = join(root, 'postcss.config.mjs')
    expect(existsSync(file), '缺少 frontend/postcss.config.mjs').toBe(true)
    expect(readFileSync(file, 'utf8')).toMatch(/@tailwindcss\/postcss/)
  })

  it('globals.css 存在且以 @import "tailwindcss" 引入', () => {
    const file = join(root, 'src/app/globals.css')
    expect(existsSync(file), '缺少 frontend/src/app/globals.css').toBe(true)
    expect(readFileSync(file, 'utf8')).toMatch(/@import\s+["']tailwindcss["']/)
  })

  it('根布局引入 globals.css', () => {
    const layout = readFileSync(join(root, 'src/app/layout.jsx'), 'utf8')
    expect(layout).toMatch(/import\s+['"]\.\/globals\.css['"]/)
  })
})

describe('构建冒烟：产物含 Tailwind 编译 CSS + 首页 SSR 直出', () => {
  // 一次构建 + 一次起服务，多条产物断言共享（build 是本文件最贵操作，勿拆分重复触发）
  let child
  let homeHtml = ''

  beforeAll(async () => {
    execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'pipe', timeout: 220_000 })
    child = spawn(
      process.execPath,
      [join(root, 'node_modules/next/dist/bin/next'), 'start', '-p', String(PORT)],
      { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] },
    )
    let lastError = ''
    for (let i = 0; i < 120; i += 1) {
      try {
        const res = await fetch(`${BASE}/`)
        if (res.ok) {
          homeHtml = await res.text()
          return
        }
        lastError = `HTTP ${res.status}`
      } catch (error) {
        lastError = String(error)
      }
      await new Promise((r) => setTimeout(r, 500))
    }
    throw new Error(`next start 未就绪：${lastError}`)
  }, 240_000)

  afterAll(() => {
    child?.kill()
  })

  it('.next 静态 CSS 含 preflight/utility 标记', () => {
    const staticDir = join(root, '.next/static')
    expect(existsSync(staticDir), '.next/static 不存在').toBe(true)
    const contents = findCss(staticDir)
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n')
    expect(contents).toContain('--tw-')
  })

  // add-homepage-top-spots design D-2 的实测结论：首页含 no-store 取数的 async RSC 区块后
  // 不再被静态预渲染（prerender-manifest.routes 里没有 "/"，而 /demo 仍在），
  // 因此本组断言从"读构建产物 index.html"改为"读真 next start 渲染的首页 HTML"——
  // 意图不变（真 Next 渲染的首页 HTML 在场），证据强度反而更高（走完整请求链路）。
  it('首页不再静态预渲染："/" 不在 prerender-manifest.routes（D-2 记录的动态化事实，加 PPR 须显式复核此处）', () => {
    const manifest = JSON.parse(readFileSync(join(root, '.next/prerender-manifest.json'), 'utf8'))
    expect(Object.keys(manifest.routes ?? {})).not.toContain('/')
    expect(Object.keys(manifest.routes ?? {})).toContain('/demo') // 对照组：无取数的页仍静态
  })

  // homepage-hero design D-7 后半段：真 Next 渲染产物断言（vitest 层做不了 priority→fetchpriority 映射）
  it('首页 HTML 含定稿 CTA 文案、唯一 h1 与 fetchpriority="high" 背景图', () => {
    const html = homeHtml
    expect(html).toContain('Stuck in China? Ask now')
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toMatch(/<img[^>]*fetchpriority="high"[^>]*>/i)
    // demo 三态页已让位首页 → 迁 /demo（demo-api MODIFIED delta），旧 h1 不得再出现在首页产物
    expect(html).not.toContain('my-first-project</h1>')
  })

  // add-homepage-ai-entry：区块参与首页 SSR 直出（规格 §7 性能与静态性的产物层断言；
  // 零网络请求/hydration 告警属浏览器层，移交 add-frontend-e2e-toolchain）
  it('首页 HTML 含 AiSceneCards 区块直出（容器 id + 区块标题 + 场景卡链接）', () => {
    const html = homeHtml
    expect(html).toContain('id="ai-scenes"')
    expect(html).toContain('卡在中国问题？直接问')
    expect(html).toContain('签证材料')
    expect(html).toContain('紧急求助')
    // 6 卡链接携 ?q= 预置问题（query 编码形态不锁，见 design D-6）
    expect(html.match(/href="\/assistant\?q=/g)).toHaveLength(6)
    // CTA 文案在可见 HTML 中恰一次（RSC payload 内嵌脚本会重复文本，故锁定文本节点上下文）
    expect(html.match(/>Stuck in China\? Ask now</g)).toHaveLength(1)
  })

  // add-homepage-feature-nav：三卡功能导航参与首页 SSR 直出（delta 需求 4；文案为 D-6 暂定稿，
  // 冒烟只断言在场不锁次数——RSC payload 双写教训见 ai-entry 轮）
  it('首页 HTML 含 FeatureNav 区块直出（容器 id + 三卡标题 + 社区/攻略纯路由锚点）', () => {
    const html = homeHtml
    expect(html).toContain('id="feature-nav"')
    for (const title of ['社区', '景点攻略', 'AI 助手']) expect(html).toContain(title)
    expect(html).toContain('href="/community"')
    expect(html).toContain('href="/spots"')
  })

  // 首页改版单元：站点外框（导航/页脚）与亮点区块参与 SSR 直出。
  // 复用同一次 build（本文件最贵操作，勿另起 describe 重复触发）。
  it('首页 HTML 含顶部导航 + #main 主体 + 亮点区块 + 页脚版权直出', () => {
    const html = homeHtml
    expect(html).toContain('aria-label="主导航"') // 桌面导航 SSR 即在场（隐藏靠 CSS 类）
    expect(html).toContain('href="#main"') // 跳转链接的目标锚点…
    expect(html).toContain('id="main"') // …与主体锚点成对
    expect(html).toContain('id="highlights"')
    expect(html).toContain('为什么直接问它')
    // React 在相邻文本节点间插 <!-- --> 分隔符，会把 © 与年份打断，故剥掉注释再校验
    expect(html.replace(/<!-- -->/g, '')).toMatch(/©\s*20\d{2}/)
    expect(html).toContain('保留所有权利')
  })
})
