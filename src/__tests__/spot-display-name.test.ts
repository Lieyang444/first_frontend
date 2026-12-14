// unify-spot-display-name-en：地名展示名的单点解析与缺失回退。
// 本单元的核心纪律是"只切语言来源、不造数据"：唯一口径是上游 title_en，缺失一律回退 title；
// 因此这里既钉回退三态，也钉「title_en 缺席/非法不得丢条目」——后者若被写成必填，
// 存量中文数据会整批判非法、表现为卡片凭空减少，比当前的降级骨架更难查。
import { describe, expect, it } from 'vitest'
import {
  normalizeTopSpots,
  spotDisplayName,
  TOP_SPOT_FIELDS,
  TOP_SPOT_REQUIRED,
  type TopSpot,
} from '@/content/top-spots'

const row = (over: Record<string, unknown> = {}) => ({
  rank: 1,
  source: 'auto',
  spot_id: '88',
  title: '西湖',
  cover_url: null,
  views_7d: 10,
  ...over,
})

describe('spotDisplayName 三态回退（榜单地名的唯一口径）', () => {
  it('title_en 非空 → 展示英文名', () => {
    expect(spotDisplayName({ ...row(), title_en: 'West Lake' } as TopSpot)).toBe('West Lake')
  })

  it('title_en 为 null / 空串 / 纯空白 / 缺席 → 一律回退 title', () => {
    for (const value of [null, '', '   ', undefined]) {
      expect(spotDisplayName({ ...row(), title_en: value } as TopSpot)).toBe('西湖')
    }
  })

  it('title_en 带首尾空白 → 去空白后取用（展示层不产生前后空格）', () => {
    expect(spotDisplayName({ ...row(), title_en: '  West Lake  ' } as TopSpot)).toBe('West Lake')
  })
})

describe('title_en 缺席或非法 MUST NOT 丢条目（规格 delta 场景）', () => {
  const tenRaw = Array.from({ length: 10 }, (_, i) => row({ rank: i + 1, spot_id: String(9000 + i) }))

  it.each([
    [undefined],
    [null],
    [''],
    ['   '],
  ])('全批 title_en=%p 时仍保留 10 条、dropped 为 0', (value) => {
    const result = normalizeTopSpots(tenRaw.map((r) => ({ ...r, title_en: value })))
    expect(result.items).toHaveLength(10)
    expect(result.dropped).toBe(0)
  })

  it('normalize 把空白形态的 title_en 归一为缺席，回退判定只发生一处', () => {
    const result = normalizeTopSpots(tenRaw.map((r) => ({ ...r, title_en: '  ' })))
    expect(result.items[0].title_en).toBeUndefined()
    expect(spotDisplayName(result.items[0])).toBe('西湖')
  })

  it('英文态经 normalize 后展示名仍为英文', () => {
    const result = normalizeTopSpots(tenRaw.map((r) => ({ ...r, title_en: 'West Lake' })))
    expect(spotDisplayName(result.items[0])).toBe('West Lake')
  })
})

describe('契约可空性钉子（防误设必填）', () => {
  it('title_en 在字段清单内但不在 required 内', () => {
    expect(TOP_SPOT_FIELDS).toContain('title_en')
    expect(TOP_SPOT_REQUIRED).not.toContain('title_en')
  })

  it('title 仍是必填：缺 title 的条目照旧被丢弃', () => {
    const bad = row({ title: undefined })
    delete (bad as Record<string, unknown>).title
    const result = normalizeTopSpots([bad])
    expect(result.items).toHaveLength(0)
    expect(result.dropped).toBe(1)
  })
})
