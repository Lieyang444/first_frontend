// 首页改版单元：站点外框（顶部导航 + 页脚）与亮点区块的结构断言。
// 沿用 hero.test / flag-consistency 的口径：RSC 与 client 组件都用 renderToStaticMarkup 直出
// HTML 做结构断言（client 组件在 SSR 只跑 render，useEffect 不执行，故这里验的是"直出态"）。
// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

const { flagRef } = vi.hoisted(() => ({ flagRef: { value: true } }))

// getter 形态：翻转后 resetModules 再 import，令 nav.config / header 读到同一新值
// （与 flag-consistency.test.tsx 同构，保证"AI 相关项同开同关"跨组件口径一致）。
vi.mock('@/lib/features', () => ({
  FEATURES: {
    get AI_CHAT() {
      return flagRef.value
    },
  },
}))

async function loadChrome() {
  vi.resetModules()
  const { SiteHeader } = await import('@/components/site/site-header')
  const { SiteFooter } = await import('@/components/site/site-footer')
  const { HighlightGrid } = await import('@/components/home/highlight-grid')
  const { Reveal } = await import('@/components/ui/reveal')
  const nav = await import('@/content/nav.config')
  return {
    header: renderToStaticMarkup(<SiteHeader />),
    footer: renderToStaticMarkup(<SiteFooter />),
    highlights: renderToStaticMarkup(<HighlightGrid />),
    reveal: renderToStaticMarkup(
      <Reveal>
        <p>渐显内容</p>
      </Reveal>,
    ),
    nav,
  }
}

beforeEach(() => {
  flagRef.value = true
})

describe('顶部导航（直出态）', () => {
  it('导航项 href 全部由 navHref 派生：锚点走 HOME_ANCHORS，社区走 Route', async () => {
    const { header } = await loadChrome()
    expect(header).toContain('aria-label="主导航"')
    for (const href of ['href="#highlights"', 'href="#top-spots"', 'href="#ai-scenes"']) {
      expect(header).toContain(href)
    }
    expect(header).toContain('href="/community"')
    // 跳转链接：键盘用户的逃生门，必须排在导航项之前
    expect(header.indexOf('href="#main"')).toBeLessThan(header.indexOf('href="#highlights"'))
  })

  it('CTA 是独立的「问 AI」，不复读 Hero 的品牌定稿文案（整页只允许一次该定稿）', async () => {
    const { header } = await loadChrome()
    expect(header).toContain('问 AI')
    expect(header).not.toContain('Stuck in China? Ask now')
    const { HERO_CONTENT } = await import('@/content/hero.config')
    expect(HERO_CONTENT.primaryCta.label).toBe('Stuck in China? Ask now')
  })

  it('汉堡开关带 aria-expanded/aria-controls，抽屉默认不渲染（不留隐藏壳）', async () => {
    const { header } = await loadChrome()
    expect(header).toContain('aria-expanded="false"')
    expect(header).toContain('aria-controls="site-nav-drawer"')
    expect(header).not.toContain('id="site-nav-drawer"')
    expect(header).not.toContain('主导航（移动端）')
  })
})

describe('页脚（直出态）', () => {
  it('含版权行、品牌名与三组链接标题', async () => {
    const { footer } = await loadChrome()
    expect(footer).toMatch(/©\s*\d{4}/)
    expect(footer).toContain('保留所有权利')
    expect(footer).toContain('TripCopilot')
    for (const title of ['产品', '探索', '开发者']) expect(footer).toContain(title)
  })

  it('外链带 target 与 rel，内链经 navHref 派生', async () => {
    const { footer } = await loadChrome()
    expect(footer).toContain('target="_blank"')
    expect(footer).toContain('rel="noreferrer noopener"')
    expect(footer).toContain('href="/demo"')
    expect(footer).toContain('href="/spots"')
  })

  it('页脚不得出现 h1（页面唯一 h1 属 Hero）', async () => {
    const { footer, header } = await loadChrome()
    expect(footer.match(/<h1[\s>]/g)).toBeNull()
    expect(header.match(/<h1[\s>]/g)).toBeNull()
  })
})

describe('亮点区块（直出态）', () => {
  it('容器 id 取 HOME_ANCHORS.HIGHLIGHTS，四卡各带图标与 h3', async () => {
    const { highlights } = await loadChrome()
    const { HOME_ANCHORS } = await import('@/lib/home-anchors')
    expect(HOME_ANCHORS.HIGHLIGHTS).toBe('highlights')
    expect(highlights).toContain(`id="${HOME_ANCHORS.HIGHLIGHTS}"`)
    expect(highlights.match(/<li[\s>]/g)).toHaveLength(4)
    expect(highlights.match(/<svg[\s>]/g)?.length).toBeGreaterThanOrEqual(4)
    expect(highlights.match(/<h3[\s>]/g)).toHaveLength(4)
    expect(highlights).toContain('<h2')
  })

  it('亮点卡不是链接（导航职责留给 FeatureNav，避免同页重复入口）', async () => {
    const { highlights } = await loadChrome()
    expect(highlights).not.toContain('<a ')
  })
})

describe('FEATURES.AI_CHAT 同开同关（外框也纳入）', () => {
  it('flag=false：导航摘掉 AI 项与 CTA，页脚摘掉 AI 链接并保留其余分组', async () => {
    flagRef.value = false
    const { header, footer } = await loadChrome()
    expect(header).not.toContain('href="#ai-scenes"')
    expect(header).not.toContain('问 AI')
    expect(header).toContain('href="#top-spots"') // 非 AI 项不受影响
    expect(footer).not.toContain('AI 助手')
    expect(footer).not.toContain('AI 提问场景')
    expect(footer).toContain('产品亮点')
    expect(footer).toContain('景点攻略')
  })
})

describe('Reveal 渐进增强', () => {
  it('SSR 直出含完整子内容，状态位为 idle（隐藏只发生在 scripting 媒体分支内）', async () => {
    const { reveal } = await loadChrome()
    expect(reveal).toContain('渐显内容')
    expect(reveal).toContain('data-fx-state="idle"')
    expect(reveal).toContain('fx-reveal')
  })
})
