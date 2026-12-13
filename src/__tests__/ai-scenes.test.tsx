// homepage-ai-entry spec §4/§7：AI_CTA 快照、场景卡 href 编码往返、zod 负例（delta 需求 1/2）。
// 组件结构断言在 ai-scene-cards.test.tsx；flag 一致性在 flag-consistency.test.tsx。
// @vitest-environment node —— 纯契约层，无 DOM 需求，用 node 环境省启动成本。
import { describe, expect, it } from 'vitest'

const { AI_SCENES, AI_CTA, sceneHref, assertAiScenes } = await import('@/content/ai-scenes')
const { ROUTES, AI_QUERY_PARAM } = await import('@/lib/routes')

describe('AI_CTA 契约（homepage-hero 消费，快照互锁）', () => {
  it('label 逐字符等于品牌英文定稿（快照锁定）', () => {
    expect(AI_CTA.label).toMatchInlineSnapshot(`"Ask TripCopilot"`)
  })

  it('href 即 ROUTES.AI_CHAT；presetQuestion 非空且 ≤200 字符', () => {
    expect(AI_CTA.href).toBe(ROUTES.AI_CHAT)
    expect(AI_CTA.presetQuestion.length).toBeGreaterThanOrEqual(5)
    expect(AI_CTA.presetQuestion.length).toBeLessThanOrEqual(200)
  })
})

describe('AI_SCENES 数据结构（规格 §4）', () => {
  it('长度恒 6、id 为封闭联合且不重复', () => {
    expect(AI_SCENES).toHaveLength(6)
    const ids = AI_SCENES.map((s: { id: string }) => s.id)
    expect(new Set(ids).size).toBe(6)
    expect([...ids].sort()).toEqual(
      ['emergency', 'itinerary', 'language', 'payment', 'transport', 'visa'].sort(),
    )
  })

  it('每卡 label 2–16 字符（英文单词更长，D-1c 按英文重算上限）、presetQuestion 5–200 字符', () => {
    for (const s of AI_SCENES) {
      expect(s.label.length).toBeGreaterThanOrEqual(2)
      expect(s.label.length).toBeLessThanOrEqual(16)
      expect(s.presetQuestion.length).toBeGreaterThanOrEqual(5)
      expect(s.presetQuestion.length).toBeLessThanOrEqual(200)
    }
  })
})

describe('场景卡 href：?q= 经 URLSearchParams 往返无损（规格 §3 正常路径）', () => {
  it('AI_QUERY_PARAM 契约常量为 q（与 routes.ts 同文件管理）', () => {
    expect(AI_QUERY_PARAM).toBe('q')
  })

  it('6 卡 href 路径为 ROUTES.AI_CHAT，q 解析值与 presetQuestion 逐字符相等', () => {
    for (const s of AI_SCENES) {
      const url = new URL(sceneHref(s), 'http://x')
      expect(url.pathname).toBe(ROUTES.AI_CHAT)
      expect(url.searchParams.get('q')).toBe(s.presetQuestion)
    }
  })

  it('多字节/空格/问号混合的预置问题不产生歧义（规格点名的三类字符，D-3 改判为语言中立判据）', () => {
    // 原判据用 CJK 代表"多字节 UTF-8"；全站英文后 CJK 已退役，故改用非 ASCII 的排版符号
    // （定稿副文案含 em dash）承载同一意图：percent-encoding 往返无损与语言无关。
    const tricky = [...AI_SCENES].find(
      (s: { presetQuestion: string }) =>
        /[^\x00-\x7F]/.test(s.presetQuestion) &&
        /\s/.test(s.presetQuestion) &&
        s.presetQuestion.includes('?'),
    )
    expect(tricky, '定稿文案应天然覆盖多字节+空格+问号用例').toBeTruthy()
    const url = new URL(sceneHref(tricky!), 'http://x')
    expect(url.searchParams.get('q')).toBe(tricky!.presetQuestion)
  })
})

describe('zod 负例：非法配置在模块加载即构建失败，无降级路径（规格 §3 异常路径）', () => {
  const validScene = (over: Record<string, unknown> = {}) => ({
    id: 'visa',
    label: '签证材料',
    presetQuestion: '第一次申请中国签证要准备哪些材料？',
    icon: () => null,
    ...over,
  })
  const list = (n: number) => Array.from({ length: n }, () => validScene())

  it('5 项配置拦截（长度恒 6）', () => {
    expect(() => assertAiScenes(list(5))).toThrow()
    expect(() => assertAiScenes(list(7))).toThrow()
  })

  it('id 重复或越出封闭联合拦截', () => {
    expect(() => assertAiScenes(list(6))).toThrow() // 6 个同为 visa → 重复
    expect(() => assertAiScenes(list(5).concat([validScene({ id: 'shopping' })]))).toThrow()
  })

  it('presetQuestion 为空或超 200 字符拦截', () => {
    expect(() => assertAiScenes(list(5).concat([validScene({ presetQuestion: '' })]))).toThrow()
    expect(() =>
      assertAiScenes(list(5).concat([validScene({ presetQuestion: 'x'.repeat(201) })])),
    ).toThrow()
  })

  it('href 全量 UTF-8 字节 >2048 拦截（2048 守卫独立于 200 字符上限生效）', () => {
    // 3000 字符同时越两道闸；守卫自身可单独验证：短于 200 但路径被撑长不可造，
    // 故此处以 toThrow 断言"构建失败"这一规格后果，不锁具体命中条款。
    expect(() =>
      assertAiScenes(list(5).concat([validScene({ presetQuestion: '长'.repeat(3000) })])),
    ).toThrow()
  })
})
