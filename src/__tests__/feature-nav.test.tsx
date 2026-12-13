// add-homepage-feature-nav 规格 §1–§4：三卡功能导航（声明序 / zod 契约 / flag 过滤 /
// 3-2-1 网格 / a11y 结构）。全部 renderToStaticMarkup 静态断言（node 环境，同 ai-scenes 先例）；
// 浏览器层（prefetch/新标签/截图/axe/死链 crawl）移交 add-frontend-e2e-toolchain（design D-7）。
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Users } from 'lucide-react'
import {
  FEATURE_NAV_CARDS,
  assertFeatureNavCards,
  gridItemClass,
  visibleNavCards,
  type FeatureNavCard,
} from '@/content/feature-nav'
import { ROUTES } from '@/lib/routes'

// 负例经 over 注入非法值（未知 id/超界文案等），故断言放宽——zod 在运行时拒绝即可
const card = (over: Record<string, unknown> = {}): FeatureNavCard =>
  ({
    id: 'community',
    title: '社区',
    subtitle: '向走过中国的路的人直接提问',
    icon: Users,
    href: ROUTES.COMMUNITY,
    flag: 'ALWAYS',
    ...over,
  }) as unknown as FeatureNavCard

describe('FEATURE_NAV_CARDS 契约（规格 §2，zod 构建期校验）', () => {
  it('合法集通过校验且长度恒 3', () => {
    expect(FEATURE_NAV_CARDS).toHaveLength(3)
    expect(() => assertFeatureNavCards(FEATURE_NAV_CARDS)).not.toThrow()
  })

  it('href 顺序等于声明序 COMMUNITY→GUIDES→AI_CHAT（规格 §1）', () => {
    expect(FEATURE_NAV_CARDS.map((c) => c.href)).toEqual([
      ROUTES.COMMUNITY,
      ROUTES.GUIDES,
      ROUTES.AI_CHAT,
    ])
  })

  it('负例：未知 id 被拒', () => {
    expect(() => assertFeatureNavCards([{ ...card({}), id: 'blog' }])).toThrow()
  })

  it('负例：副文案 41 字符被拒（上限 40，规格 §2）', () => {
    expect(() => assertFeatureNavCards([card({ subtitle: 'x'.repeat(41) })])).toThrow()
  })

  it('负例：标题 1 字符被拒（下限 2，规格 §2）', () => {
    expect(() => assertFeatureNavCards([card({ title: '社' })])).toThrow()
  })

  it('负例：id 重复被拒', () => {
    expect(() =>
      assertFeatureNavCards([
        card({ id: 'community' }),
        card({ id: 'community', href: ROUTES.GUIDES }),
        card({ id: 'guides', href: ROUTES.GUIDES }),
      ]),
    ).toThrow()
  })

  it('负例：href 不在 Route 值集被拒', () => {
    expect(() => assertFeatureNavCards([card({ href: '/blog' })])).toThrow()
  })
})

describe('visibleNavCards：flag 过滤保持声明序（design D-4）', () => {
  const [community, guides, ai] = FEATURE_NAV_CARDS

  it('AI_CHAT=true：三卡按声明序在场', () => {
    expect(visibleNavCards(FEATURE_NAV_CARDS, { AI_CHAT: true })).toEqual([
      community,
      guides,
      ai,
    ])
  })

  it('AI_CHAT=false：只剩社区+攻略，相对顺序不变', () => {
    expect(visibleNavCards(FEATURE_NAV_CARDS, { AI_CHAT: false })).toEqual([
      community,
      guides,
    ])
  })

  it('ALWAYS 恒真逃生门：hand-crafted 全 ALWAYS 卡不受任何 flag 影响', () => {
    const always = [card({ id: 'community' }), card({ id: 'guides', href: ROUTES.GUIDES })]
    expect(visibleNavCards(always, { AI_CHAT: false })).toHaveLength(2)
  })

  it('hand-crafted 全 AI_CHAT 卡且 flag=false：0 卡且 console.warn 恰一次', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const allGated = FEATURE_NAV_CARDS.map((c) => ({ ...c, flag: 'AI_CHAT' as const }))
    expect(visibleNavCards(allGated, { AI_CHAT: false })).toHaveLength(0)
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })
})

describe('gridItemClass：3-2-1 网格补位（design D-3，容器类恒定）', () => {
  const SPAN = 'md:col-span-2 lg:col-span-1'

  it.each([
    [3, 0],
    [3, 1],
    [2, 0],
    [2, 1],
  ] as const)('total=%i index=%i 无 col-span', (total, index) => {
    expect(gridItemClass(total, index)).not.toContain('col-span')
  })

  it('total=3 index=2：末位通栏补位（md 两列第二行占满）', () => {
    expect(gridItemClass(3, 2)).toContain('md:col-span-2')
    expect(gridItemClass(3, 2)).toContain('lg:col-span-1')
    expect(gridItemClass(3, 2)).toBe(SPAN)
  })

  it('total=1 index=0：单卡通栏居中（md 下不左孤）', () => {
    expect(gridItemClass(1, 0)).toBe(SPAN)
  })
})

// 静态标记剥离器：可访问名 = 链接内全部文本按序拼接（sr-only 与可见文本对 AT 等价）。
const anchorInner = (html: string, href: string) => {
  const m = html.match(new RegExp(`<a [^>]*href="${href}"[^>]*>([\\s\\S]*?)</a>`))
  if (!m) throw new Error(`未找到 href=${href} 的锚点`)
  return m[1]
}
// 只缩进换行（标签间排版空白）→ 词内空格保留（"AI 助手"的空格是可访问名的一部分）
const textOf = (h: string) => h.replace(/<[^>]*>/g, '').replace(/\n\s*/g, '')

describe('FeatureNav 渲染结构（规格 §1/§3，design D-5/D-6）', () => {
  it('区块 id 与 ul aria-label="Feature navigation"；容器三档网格类恒定', async () => {
    const { FeatureNav } = await import('@/components/home/feature-nav')
    const html = renderToStaticMarkup(<FeatureNav />)
    expect(html).toContain('id="feature-nav"')
    expect(html).toContain('<ul')
    expect(html).toContain('aria-label="Feature navigation"')
    expect(html).toContain('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3')
  })

  it('三卡为真实 <a href>，顺序等于声明序', async () => {
    const { FeatureNav } = await import('@/components/home/feature-nav')
    const html = renderToStaticMarkup(<FeatureNav />)
    const hrefs = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1])
    expect(hrefs).toEqual([ROUTES.COMMUNITY, ROUTES.GUIDES, ROUTES.AI_CHAT])
  })

  it('每卡可访问名 = 标题+": "+副文案（sr-only 拼接，不锁具体文案）', async () => {
    const { FeatureNav } = await import('@/components/home/feature-nav')
    const html = renderToStaticMarkup(<FeatureNav />)
    for (const c of FEATURE_NAV_CARDS) {
      expect(textOf(anchorInner(html, c.href))).toBe(`${c.title}: ${c.subtitle}`)
    }
  })

  it('图标为装饰（每个 svg 均 aria-hidden）；不引入第二个 h1', async () => {
    const { FeatureNav } = await import('@/components/home/feature-nav')
    const html = renderToStaticMarkup(<FeatureNav />)
    expect(html).toContain('<svg')
    expect(html.match(/<svg(?![^>]*aria-hidden)[^>]*>/g)).toBeNull()
    expect(html).not.toContain('<h1')
  })

  it('三卡态：仅末位网格项带补位 span 类（恰一次）', async () => {
    const { FeatureNav } = await import('@/components/home/feature-nav')
    const html = renderToStaticMarkup(<FeatureNav />)
    expect(html.match(/md:col-span-2/g)).toHaveLength(1)
  })

  it('可见卡为 0 时渲染 null，不留空区块（0 卡 warn 归 visibleNavCards）', async () => {
    vi.resetModules()
    vi.doMock('@/content/feature-nav', async (importOriginal) => ({
      ...((await importOriginal()) as Record<string, unknown>),
      visibleNavCards: () => [],
    }))
    const { FeatureNav } = await import('@/components/home/feature-nav')
    expect(renderToStaticMarkup(<FeatureNav />)).toBe('')
    vi.doUnmock('@/content/feature-nav')
    vi.resetModules()
  })
})
