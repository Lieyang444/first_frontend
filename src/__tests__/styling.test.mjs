// @vitest-environment node
// frontend-styling-stack spec：统一样式管线（Tailwind v4 CSS-first 三要素 + 构建产物含 utility CSS）。
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'

// Next 16（Turbopack）CSS 产物在 .next/static/chunks/*.css（webpack 时代是 .next/static/css/），故递归收集。
const findCss = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? findCss(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
  )

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url)))) // frontend/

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

describe('构建冒烟：产物含 Tailwind 编译 CSS + Hero 首屏直出', () => {
  // 一次构建、两条产物断言共享（build 是本文件最贵操作，勿拆分重复触发）
  beforeAll(() => {
    execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'pipe', timeout: 220_000 })
  }, 240_000)

  it('.next 静态 CSS 含 preflight/utility 标记', () => {
    const staticDir = join(root, '.next/static')
    expect(existsSync(staticDir), '.next/static 不存在').toBe(true)
    const contents = findCss(staticDir)
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n')
    expect(contents).toContain('--tw-')
  })

  // homepage-hero design D-7 后半段：真 Next 预渲染产物断言（vitest 层做不了 priority→fetchpriority 映射）
  it('首页 HTML 含定稿 CTA 文案、唯一 h1 与 fetchpriority="high" 背景图', () => {
    const html = readFileSync(join(root, '.next/server/app/index.html'), 'utf8')
    expect(html).toContain('Stuck in China? Ask now')
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toMatch(/<img[^>]*fetchpriority="high"[^>]*>/i)
    // demo 三态页已让位首页 → 迁 /demo（demo-api MODIFIED delta），旧 h1 不得再出现在首页产物
    expect(html).not.toContain('my-first-project</h1>')
  })

  // add-homepage-ai-entry：区块参与首页 SSR 直出（规格 §7 性能与静态性的产物层断言；
  // 零网络请求/hydration 告警属浏览器层，移交 add-frontend-e2e-toolchain）
  it('首页 HTML 含 AiSceneCards 区块直出（容器 id + 区块标题 + 场景卡链接）', () => {
    const html = readFileSync(join(root, '.next/server/app/index.html'), 'utf8')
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
    const html = readFileSync(join(root, '.next/server/app/index.html'), 'utf8')
    expect(html).toContain('id="feature-nav"')
    for (const title of ['社区', '景点攻略', 'AI 助手']) expect(html).toContain(title)
    expect(html).toContain('href="/community"')
    expect(html).toContain('href="/spots"')
  })
})
