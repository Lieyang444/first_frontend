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
    // redesign-homepage-overseas-market D-7：法务承载页零取数，应与 /demo 同为静态预渲染
    for (const path of ['/privacy', '/terms', '/contact']) {
      expect(Object.keys(manifest.routes ?? {}), `${path} 应静态直出`).toContain(path)
    }
  })

  // homepage-hero design D-7 后半段：真 Next 渲染产物断言（vitest 层做不了 priority→fetchpriority 映射）
  // redesign-homepage-overseas-market D-3：定稿 CTA 由中文改判为英文，旧串转为"不得在场"负例。
  it('首页 HTML 含定稿英文 CTA 文案、唯一 h1 与 fetchpriority="high" 背景图', () => {
    const html = homeHtml
    expect(html).toContain('Ask TripCopilot')
    expect(html).not.toContain('Stuck in China? Ask now') // delta 场景"旧中文定稿不再存在"
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toMatch(/<img[^>]*fetchpriority="high"[^>]*>/i)
    // demo 三态页已让位首页 → 迁 /demo（demo-api MODIFIED delta），旧 h1 不得再出现在首页产物
    expect(html).not.toContain('my-first-project</h1>')
  })

  // redesign-homepage-overseas-market D-3 末行：中文回潮是这次改版最容易复发的缺陷，
  // 故在真渲染产物上锁"可见文本零 CJK"（剥 script 的 RSC payload 与 style，再剥标签）。
  it('首页可见文本零 CJK（全站英文，中文文案退役；数据侧榜单标题按裁决 3 除外）', () => {
    let html = homeHtml
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
    // D-1c / 裁决 3：上游 title 现为中文专名，英文 title_en 另开单元交付。后端在跑时
    // 这些标题会真实出现在首页，不摘除 #top-spots 整块会让本断言替未交付的契约改动买单。
    // 摘除必须**全局**做：榜单在产物里出现两次 —— Suspense 骨架
    // `<template id="B:0"><section id="top-spots" aria-busy="true">` 与真内容
    // `<div hidden id="S:0"><section id="top-spots">`。原先只切 indexOf 命中的第一处，
    // 那正是没有中文的骨架，真标题全留在 hidden 块里 → 后端一起就跑就红（2026-12-14 实测：
    // 在未改动的基线上同样失败，属既有缺陷）。榜单 section 内不嵌 section，故非贪婪可行。
    html = html.replace(/<section id="top-spots"[\s\S]*?<\/section>/g, ' ')
    const visible = html.replace(/<[^>]+>/g, ' ')
    expect(visible).not.toMatch(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/)
  })

  // add-homepage-ai-entry：区块参与首页 SSR 直出（规格 §7 性能与静态性的产物层断言；
  // 零网络请求/hydration 告警属浏览器层，移交 add-frontend-e2e-toolchain）
  it('首页 HTML 含 AiSceneCards 区块直出（容器 id + 区块标题 + 场景卡链接）', () => {
    const html = homeHtml
    expect(html).toContain('id="ai-scenes"')
    expect(html).toContain('Ask the questions you actually have')
    expect(html).toContain('Visa')
    expect(html).toContain('Emergency')
    // 6 卡链接携 ?q= 预置问题（query 编码形态不锁，见 design D-6）
    expect(html.match(/href="\/assistant\?q=/g)).toHaveLength(6)
    // CTA 文案在可见 HTML 中恰一次（RSC payload 内嵌脚本会重复文本，故锁定文本节点上下文）
    expect(html.match(/>Ask TripCopilot</g)).toHaveLength(1)
  })

  // add-homepage-feature-nav：三卡功能导航参与首页 SSR 直出（delta 需求 4；文案为 D-6 暂定稿，
  // 冒烟只断言在场不锁次数——RSC payload 双写教训见 ai-entry 轮）
  it('首页 HTML 含 FeatureNav 区块直出（容器 id + 三卡标题 + 社区/攻略纯路由锚点）', () => {
    const html = homeHtml
    expect(html).toContain('id="feature-nav"')
    for (const title of ['Community', 'Guides', 'AI Assistant']) expect(html).toContain(title)
    expect(html).toContain('href="/community"')
    expect(html).toContain('href="/spots"')
  })

  // redesign-homepage-overseas-market（homepage-trust ADDED）：使用流程分区静态直出，
  // 位置在亮点之后；不锁文案，只锁语义（<ol> + 3~4 项 + 区块唯一 h2）。
  it('首页 HTML 含 #how-it-works 流程分区（<ol> 3~4 项 + 唯一 h2 + 排在亮点之后）', () => {
    // RSC payload 内嵌脚本也带这些字符串，故先剥 script，只留真实 DOM 再定位切片
    const html = homeHtml.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    expect(html).toContain('id="how-it-works"')
    const start = html.indexOf('id="how-it-works"')
    const section = html.slice(start, html.indexOf('</section>', start))
    expect(section.length).toBeGreaterThan(0)
    expect(section).toContain('<ol')
    const items = (section.match(/<li[\s>]/g) ?? []).length
    expect(items).toBeGreaterThanOrEqual(3)
    expect(items).toBeLessThanOrEqual(4)
    expect((section.match(/<h2[\s>]/g) ?? []).length).toBe(1)
    expect(html.indexOf('id="highlights"')).toBeLessThan(start)
    // D-6：无素材即整块消失——本单元不产出社会证明分区，也不留空壳
    expect(html).not.toMatch(/id="(testimonials|social-proof|partners)"/)
  })

  // 首页改版单元：站点外框（导航/页脚）与亮点区块参与 SSR 直出。
  // 复用同一次 build（本文件最贵操作，勿另起 describe 重复触发）。
  it('首页 HTML 含顶部导航 + #main 主体 + 亮点区块 + 页脚版权直出', () => {
    const html = homeHtml
    expect(html).toContain('aria-label="Main navigation"') // 桌面导航 SSR 即在场（隐藏靠 CSS 类）
    expect(html).toContain('href="#main"') // 跳转链接的目标锚点…
    expect(html).toContain('id="main"') // …与主体锚点成对
    expect(html).toContain('id="highlights"')
    expect(html).toContain('Why ask it directly')
    // React 在相邻文本节点间插 <!-- --> 分隔符，会把 © 与年份打断，故剥掉注释再校验
    expect(html.replace(/<!-- -->/g, '')).toMatch(/©\s*20\d{2}/)
    expect(html).toContain('All rights reserved')
  })

  // redesign-homepage-overseas-market D-7：页脚法务链接不得形成死链——三路径在真渲染下
  // 必须 200 且渲染出正文容器与站点外框（同批交付的承载页）。
  it('法务三路径 200 且承载页有正文容器与页脚（非 404）', async () => {
    for (const path of ['/privacy', '/terms', '/contact']) {
      const res = await fetch(`${BASE}${path}`)
      expect(res.status, `${path} 应 200`).toBe(200)
      const html = await res.text()
      expect(html).toContain('id="main"')
      expect(html).toContain('<footer')
      expect(html).toContain('aria-label="Main navigation"')
    }
  })

  // 封面自托管后的硬断言。这条的由来：seed 曾把 cover_url 写成 https://images.example.com/...
  // （一个不存在的域），next/image 代理打上游失败直接返 500，前端 onError 降级成渐变占位，
  // 于是 8 张封面在首页**看起来完全正常**地挂了很久 —— 页面看不出来，只有产物层能看出来。
  // 断言"必须是站内相对路径"比"必须 200"更前置：假域名会在解码阶段就红，而不是等到网络层。
  it('首页 HTML 里每个 /_next/image 都指向站内路径且返回 200', async () => {
    // RSC payload 里的 URL 带转义引号，故同时以引号和反斜杠收尾；HTML 实体 &amp; 要先还原。
    const found =
      homeHtml.replace(/&amp;/g, '&').match(/\/_next\/image\?[^"'\s\\]+/g) ?? []
    expect(found.length, '首页至少应有 Hero 背景图走 /_next/image').toBeGreaterThan(0)
    for (const raw of new Set(found)) {
      const url = new URL(raw, BASE)
      const origin = url.searchParams.get('url')
      expect(origin, `封面 url 参数应是站内相对路径，实得 ${origin}`).toMatch(/^\//)
      const res = await fetch(url)
      expect(res.status, `${raw} 应 200`).toBe(200)
    }
  })

  // 封面三态的可观测口径（data-cover）要真的落到 <img> 上，浏览器巡检才分得清 ok/error。
  // 后端没跑时首页没有榜单（规格 §1 空数据不渲染区块），此时无对象可断言，直接跳过。
  it('榜单封面 <img> 透传 data-cover="ok"（Next 16 把 data-* 带到 img 上）', () => {
    const start = homeHtml.indexOf('id="top-spots"')
    if (start < 0) return
    const block = homeHtml.slice(start, homeHtml.indexOf('</section>', start))
    for (const tag of block.match(/<img[^>]*_next\/image[^>]*>/g) ?? []) {
      expect(tag).toMatch(/data-cover="ok"/)
    }
  })
})
