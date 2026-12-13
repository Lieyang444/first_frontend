// redesign-homepage-overseas-market（homepage-trust ADDED 两条需求）：使用流程分区的语义与
// 零取数断言，以及社会证明"无素材即整块消失"的断言。
// 组件是 RSC → renderToStaticMarkup 直出 HTML 做结构断言（沿 hero 先例 D-7）；
// 产物层（真 next start 的首页 HTML 含 #how-it-works）见 styling.test.mjs。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

const { HowItWorks } = await import('@/components/home/how-it-works')
const { TrustSection } = await import('@/components/home/trust-section')
const { HOW_IT_WORKS, assertHowItWorks } = await import('@/content/how-it-works')
const { TRUST_ITEMS, assertTrustItems } = await import('@/content/trust')

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html')

afterEach(() => {
  vi.restoreAllMocks()
})

describe('使用流程分区（delta 需求 1）', () => {
  it('步骤数据集中在 content/ 且为 3~4 步、文案非空英文', () => {
    expect(HOW_IT_WORKS.steps.length).toBeGreaterThanOrEqual(3)
    expect(HOW_IT_WORKS.steps.length).toBeLessThanOrEqual(4)
    for (const step of HOW_IT_WORKS.steps) {
      expect(step.title.trim().length).toBeGreaterThan(0)
      expect(step.desc.trim().length).toBeGreaterThan(0)
      expect(`${step.title}${step.desc}`).not.toMatch(/[\u4e00-\u9fff]/)
    }
    expect(`${HOW_IT_WORKS.title}${HOW_IT_WORKS.subtitle}`).not.toMatch(/[\u4e00-\u9fff]/)
  })

  it('直出为 <ol> 语义、项数与数据等长、区块含唯一 h2（不产 h1）', () => {
    const html = renderToStaticMarkup(<HowItWorks />)
    const doc = parse(html)
    const section = doc.getElementById('how-it-works')
    expect(section).toBeTruthy()
    const list = section!.querySelector('ol')
    expect(list, '流程必须用有序列表承载（步骤有先后语义）').toBeTruthy()
    expect(list!.querySelectorAll(':scope > li')).toHaveLength(HOW_IT_WORKS.steps.length)
    expect(section!.querySelectorAll('h2')).toHaveLength(1)
    expect(section!.querySelectorAll('h1')).toHaveLength(0)
  })

  it('每步可见文本含标题与说明（静态直出，不靠运行时拼接）', () => {
    const html = renderToStaticMarkup(<HowItWorks />)
    for (const step of HOW_IT_WORKS.steps) {
      expect(html).toContain(step.title)
      expect(html).toContain(step.desc)
    }
  })

  it('零取数：渲染期间不触碰 fetch（delta 明确 MUST NOT 新增请求）', () => {
    const spy = vi.fn()
    const original = globalThis.fetch
    globalThis.fetch = spy as unknown as typeof fetch
    try {
      renderToStaticMarkup(<HowItWorks />)
    } finally {
      globalThis.fetch = original
    }
    expect(spy).not.toHaveBeenCalled()
  })

  it('zod 负例：2 步或 5 步、空标题均拦截（构建期即失败，与其余 content 同口径）', () => {
    const step = { id: 'ask', title: 'Ask in plain English', desc: 'Type it as you would say it.' }
    expect(() => assertHowItWorks({ ...HOW_IT_WORKS, steps: [step, { ...step, id: 'b' }] })).toThrow()
    expect(() =>
      assertHowItWorks({
        ...HOW_IT_WORKS,
        steps: Array.from({ length: 5 }, (_, i) => ({ ...step, id: `s${i}` })),
      }),
    ).toThrow()
    expect(() =>
      assertHowItWorks({ ...HOW_IT_WORKS, steps: [step, { ...step, id: 'b', title: '' }] }),
    ).toThrow()
  })
})

describe('社会证明分区（delta 需求 2：无真实素材即整块不渲染）', () => {
  it('素材数组为空 → 组件直出空串，不留空容器或骨架', () => {
    expect(TRUST_ITEMS).toHaveLength(0) // 本单元裁决：无素材，MUST NOT 编造
    expect(renderToStaticMarkup(<TrustSection />)).toBe('')
  })

  it('zod 要求每条带可追溯 source（缺 source 即拦截，防臆造评价进入内容层）', () => {
    expect(() => assertTrustItems([])).not.toThrow()
    expect(() =>
      // quote / author 均合法，唯一缺陷是缺 source —— 保证拦截理由不错位
      assertTrustItems([{ id: 'x', quote: 'A genuinely useful thread', author: 'Someone' } as unknown as never]),
    ).toThrow(/source/)
  })
})
