// 规格 §4：榜单卡 = 整卡单链接 + 4:3 封面三态 + 与横滑/栅格断点同源的可测类名。
// 断点类名与 sizes 从 content/top-spots.ts 导出，测试与实现读同一常量（改断点只需改一处）。
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => (
    <img src={String(props.src ?? 'stub')} alt={props.alt as string} data-sizes={(props.sizes as string) ?? ''} />
  ),
}))

const { SpotCard } = await import('@/components/home/spot-card')
const { RANKING_LIST_CLASS, RANKING_ITEM_CLASS, COVER_SIZES, spotDetailHref, spotDisplayName } =
  await import('@/content/top-spots')

const base = {
  rank: 1,
  source: 'auto' as const,
  spot_id: '88',
  title: '外滩',
  cover_url: 'https://cdn.example/88.webp',
  views_7d: 12999,
}

describe('断点与尺寸的单一来源（规格 §4）', () => {
  it('列表类名同时含移动端横滑（overflow-x-auto + snap-x）与桌面栅格（md 2 列 / xl 5 列）', () => {
    expect(RANKING_LIST_CLASS).toMatch('overflow-x-auto')
    expect(RANKING_LIST_CLASS).toMatch('snap-x')
    expect(RANKING_LIST_CLASS).toMatch('md:grid-cols-2')
    expect(RANKING_LIST_CLASS).toMatch('xl:grid-cols-5')
  })

  it('卡片类名含固定宽 + shrink-0 + snap-start（横滑不压缩、吸附对齐）', () => {
    expect(RANKING_ITEM_CLASS).toMatch('shrink-0')
    expect(RANKING_ITEM_CLASS).toMatch('snap-start')
    // 定宽只在移动档成立：进 md 栅格必须交回宽度。缺 md:w-auto 时 240px 的卡顶开五列
    // 201.6px 的轨道，实测相邻卡重叠 22.4px（封面是渐变占位时看不出来）。
    expect(RANKING_ITEM_CLASS).toMatch('md:w-auto')
  })

  it('卡片直出带该卡片类名，封面 sizes 取 COVER_SIZES 常量', () => {
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(<SpotCard item={base} />),
      'text/html',
    )
    expect(doc.querySelector('li')?.className).toMatch(RANKING_ITEM_CLASS)
    expect(doc.querySelector('img')?.getAttribute('data-sizes')).toBe(COVER_SIZES)
  })
})

describe('详情页链接（需求 5）', () => {
  it('spotDetailHref 生成 /spots/{id}；空或纯空白 id 抛错而非产出 /spots/', () => {
    expect(spotDetailHref('88')).toBe('/spots/88')
    expect(() => spotDetailHref('')).toThrow()
    expect(() => spotDetailHref('   ')).toThrow()
  })
})

describe('封面三态（规格 §4）', () => {
  it('cover_url 为 null（契约 nullable）→ 不产出 <img>，改为同 4:3 尺寸渐变占位', () => {
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(<SpotCard item={{ ...base, cover_url: null }} />),
      'text/html',
    )
    expect(doc.querySelector('img')).toBeNull()
    expect(doc.querySelector('[data-cover="placeholder"]')).toBeTruthy()
    expect(doc.querySelector('[data-cover="placeholder"]')?.className).toMatch('aspect-[4/3]')
  })
})

// unify-spot-display-name-en：卡面地名与封面 alt 必须同源于 spotDisplayName，
// 否则出现"标题英文、alt 中文"这类读屏与视觉不一致的漂移。
describe('地名展示名同源（unify-spot-display-name-en）', () => {
  const renderDoc = (over: Record<string, unknown>) => {
    const item = { ...base, ...over }
    return new DOMParser().parseFromString(renderToStaticMarkup(<SpotCard item={item} />), 'text/html')
  }

  it('title_en 非空 → 可见标题与 alt 同为该英文名', () => {
    const doc = renderDoc({ title_en: 'the Bund' })
    expect(doc.querySelector('.line-clamp-2')?.textContent).toBe('the Bund')
    expect(doc.querySelector('img')?.getAttribute('alt')).toBe('the Bund')
  })

  it('title_en 缺席或纯空白 → 两处同回退 title，卡面不缺字', () => {
    for (const value of [undefined, '   ']) {
      const doc = renderDoc({ title_en: value })
      expect(doc.querySelector('.line-clamp-2')?.textContent).toBe('外滩')
      expect(doc.querySelector('img')?.getAttribute('alt')).toBe('外滩')
    }
  })

  it('两处文本等于 spotDisplayName 的返回值（单一来源钉子）', () => {
    const item = { ...base, title_en: 'the Bund' }
    const doc = renderDoc({ title_en: 'the Bund' })
    const expected = spotDisplayName(item)
    expect(doc.querySelector('.line-clamp-2')?.textContent).toBe(expected)
    expect(doc.querySelector('img')?.getAttribute('alt')).toBe(expected)
  })
})
