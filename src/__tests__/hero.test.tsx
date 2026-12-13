// homepage-hero spec：Hero 首屏结构断言（design D-7）。
// HeroSection 是 RSC，客户端渲染 API 不适用其函数本体 → renderToStaticMarkup 直出 HTML 做结构断言
// （该产物本身就是"零 JS 的 HTML"，是禁用 JS 场景验收的前半段，浏览器层已移交 add-frontend-e2e-toolchain）。
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

// vitest 下 next/image 无 loader 上下文，mock 为透传 <img>；priority→fetchpriority 的映射
// 断言放在 styling.test.mjs 的 build 冒烟里（那里检查的是真 Next 产物），本文件只验结构与兜底层。
vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => {
    const src = typeof props.src === 'string' ? props.src : 'stub-src'
    return (
      <img
        src={src}
        alt={props.alt as string}
        className={props.className as string | undefined}
        data-sizes={(props.sizes as string | undefined) ?? ''}
      />
    )
  },
}))

const { HeroSection } = await import('@/components/home/hero-section')
const { HERO_CONTENT, assertHeroContent } = await import('@/content/hero.config')
const { ROUTES } = await import('@/lib/routes')
const { AI_CTA } = await import('@/content/ai-scenes')
const { AiSceneCards } = await import('@/components/home/ai-scene-cards')
const { FeatureNav } = await import('@/components/home/feature-nav') // add-homepage-feature-nav

const render = (content: Parameters<typeof HeroSection>[0]['content']) =>
  renderToStaticMarkup(<HeroSection content={content} />)

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html')

describe('Hero 首屏静态直出', () => {
  it('主 CTA 文案精确等于品牌英文定稿（快照锁定，与 ai-entry 的 AI_CTA 快照互锁）', () => {
    expect(HERO_CONTENT.primaryCta.label).toMatchInlineSnapshot(`"Ask TripCopilot"`)
  })

  // redesign-homepage-overseas-market D-3 末行：Hero 是首屏门面，中文回潮在此最刺眼，
  // 故 DOM 层单独锁一次（产物层同判据见 styling.test.mjs）。
  it('Hero 可见文本零 CJK（海外市场单一定位，中文文案退役）', () => {
    const visible = render(HERO_CONTENT)
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z]+;/gi, ' ')
    expect(visible.trim()).not.toBe('') // 前置条件：剥完标签仍有可见文本
    expect(visible).not.toMatch(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/)
  })

  it('RSC 直出含标题/副标题/主 CTA，且 h1 有且仅有一个', () => {
    const html = render(HERO_CONTENT)
    expect(html).toContain(HERO_CONTENT.title)
    expect(html).toContain(HERO_CONTENT.subtitle)
    expect(html).toContain(HERO_CONTENT.primaryCta.label)
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  })

  it('主 CTA 为单一真实链接，href 取自 ROUTES.AI_CHAT 且无嵌套交互元素', () => {
    expect(ROUTES.AI_CHAT).toBe('/assistant') // D-2 冻结值，漂移即两仓失败
    const doc = parse(render(HERO_CONTENT))
    const cta = doc.querySelectorAll(`a[href="${ROUTES.AI_CHAT}"]`)
    expect(cta).toHaveLength(1)
    expect(cta[0].querySelector('a, button')).toBeNull()
    expect(cta[0].textContent).toBe(HERO_CONTENT.primaryCta.label)
  })

  it('次级引导渲染为页内锚点（anchorId 可配，默认 top-spots）', () => {
    const doc = parse(render(HERO_CONTENT))
    const anchors = [...doc.querySelectorAll('a')].filter((a) =>
      (a.getAttribute('href') ?? '').startsWith('#'),
    )
    expect(anchors).toHaveLength(1)
    expect(anchors[0].getAttribute('href')).toBe('#top-spots')
  })

  it('secondaryCta 省略时整条次级引导不渲染', () => {
    const { secondaryCta, ...withoutSecondary } = HERO_CONTENT
    expect(secondaryCta, '前置条件：定稿配置应含次级引导').toBeTruthy()
    const html = render(withoutSecondary)
    expect(html).not.toContain('#top-spots')
    expect(html).not.toContain(secondaryCta!.label)
  })

  it('渐变底层与背景图片同容器：图片失败/缺失时渐变恒在、布局零偏移', () => {
    const doc = parse(render(HERO_CONTENT))
    const gradientClass = HERO_CONTENT.fallbackGradient.split(' ')[0] // "from-sky-600"
    const bg = doc.querySelector(`[class*="${gradientClass}"]`)
    expect(bg, `找不到含渐变类 ${gradientClass} 的底层容器`).toBeTruthy()
    const img = bg!.querySelector('img')
    expect(img, '图片节点未叠加在渐变容器内').toBeTruthy()
    expect(img!.getAttribute('alt')).toBe(HERO_CONTENT.background.alt)
    expect(img!.getAttribute('alt')).not.toBe('')
  })
})

describe('Hero 内容构建期校验（zod，负例即构建/CI 失败）', () => {
  it('合法配置通过（模块加载已 parse 过一次，此处显式复验）', () => {
    expect(() => assertHeroContent(HERO_CONTENT)).not.toThrow()
  })

  it('title 超 60 字符拦截', () => {
    expect(() => assertHeroContent({ ...HERO_CONTENT, title: 'x'.repeat(61) })).toThrow()
  })

  it('subtitle 超 160 / CTA label 超 24 字符拦截', () => {
    expect(() => assertHeroContent({ ...HERO_CONTENT, subtitle: 'x'.repeat(161) })).toThrow()
    expect(() =>
      assertHeroContent({
        ...HERO_CONTENT,
        primaryCta: { ...HERO_CONTENT.primaryCta, label: 'x'.repeat(25) },
      }),
    ).toThrow()
  })

  it('装饰性空 alt 拦截（应改传渐变而非图片）', () => {
    expect(() =>
      assertHeroContent({
        ...HERO_CONTENT,
        background: { ...HERO_CONTENT.background, alt: '' },
      }),
    ).toThrow()
  })

  it('anchorId 非法字符拦截（仅允许 [a-z0-9-]{1,64}）', () => {
    expect(() =>
      assertHeroContent({
        ...HERO_CONTENT,
        secondaryCta: { label: '看榜单', anchorId: 'Top_Spots' },
      }),
    ).toThrow()
  })
})

// add-homepage-ai-entry：Hero 侧对 AI_CTA 契约的消费互锁（design D-1）。
// Hero CTA 保持纯路由不带 ?q=（稳态 homepage-hero 规格 Scenario 钉"单一 <a href="/assistant">"）；
// "import 而非复制"由 hero.config.ts 唯一 import 点保证，此处断言值同源与合页唯一性。
describe('ai-entry 契约互锁（AI_CTA 单一来源）', () => {
  it('hero.config 的 primaryCta 与 AI_CTA 导出内容同源，href 保持纯路由', () => {
    expect(HERO_CONTENT.primaryCta.label).toBe(AI_CTA.label)
    expect(HERO_CONTENT.primaryCta.href).toBe(AI_CTA.href)
    expect(AI_CTA.href).toBe(ROUTES.AI_CHAT) // 不带 ?q=（D-1：presetQuestion 由场景卡/AI 域消费）
  })

  it('合页（Hero + AiSceneCards + FeatureNav）同屏英文定稿 CTA 有且仅有一个', () => {
    const html =
      render(HERO_CONTENT) +
      renderToStaticMarkup(<AiSceneCards />) +
      renderToStaticMarkup(<FeatureNav />)
    expect(html.match(/Ask TripCopilot/g)).toHaveLength(1)
    // 场景卡/功能导航卡都不复制该文案作卡面（语义独立；nav AI 卡仅链接不复读 CTA）
    expect(renderToStaticMarkup(<AiSceneCards />)).not.toContain('Ask TripCopilot')
    expect(renderToStaticMarkup(<FeatureNav />)).not.toContain('Ask TripCopilot')
  })
})
