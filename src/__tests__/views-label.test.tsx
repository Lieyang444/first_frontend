// 规格 §3 + 需求 6：阅读数展示格式化的唯一口径（千分位 + 万以下不缩写、万以上向下取整）。
// 边界值逐条钉死，避免各处各自实现导致同一数字两种写法。
// redesign-homepage-overseas-market（homepage-top-spots MODIFIED）：单位由中文数量词"万"
// 改为海外读者可读的 K/M；阈值（≥10000 才缩写）、向下取整方向与一位小数三点语义不变。
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { formatViews, ViewsLabel } from '@/components/home/views-label'

describe('formatViews 边界（规格 §3）', () => {
  it.each([
    [0, '0'],
    [1, '1'],
    [999, '999'],
    [1000, '1,000'],
    [9876, '9,876'],
    [9999, '9,999'],
    [10000, '10.0K'],
    [10500, '10.5K'],
    [12999, '12.9K'],
    [999999, '999.9K'],
    [1500000, '1.5M'],
  ] as const)('%i → %s', (input, expected) => {
    expect(formatViews(input)).toBe(expected)
  })

  it('万以上向下取整到 0.1K（不得四舍五入成 13.0K/1000.0K）', () => {
    expect(formatViews(12999)).toBe('12.9K')
    expect(formatViews(999999)).toBe('999.9K')
  })

  it('非法/缺失输入降级为空串而非 NaN（后端 cover/views 可缺失的防御）', () => {
    expect(formatViews(Number.NaN)).toBe('')
    expect(formatViews(undefined)).toBe('')
    expect(formatViews(null)).toBe('')
  })
})

describe('ViewsLabel 组件', () => {
  it('渲染格式化文本，供榜单卡与热帖卡复用同一件', () => {
    const html = renderToStaticMarkup(<ViewsLabel value={9876} />)
    expect(html).toContain('9,876')
  })
})
