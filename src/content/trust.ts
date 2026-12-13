// redesign-homepage-overseas-market（homepage-trust ADDED 需求 2）：社会证明（用户评价 /
// 合作方）素材的单一来源。本单元的裁决（design D-6）是**无真实素材即整块不渲染**：
// 伪造 testimonial 与合作方名称属虚构事实，实现方 MUST NOT 生成、改写或臆测。
//
// TODO(owner): 需要真人评价或合作方授权时，在此追加条目——每条 MUST 带可追溯的 source
// （指向可公开核对的出处：具名用户页、合作方官方公告链接等），zod 会拦住缺 source 的条目。
// 素材到货前本数组保持为空，TrustSection 直出空串、不留空壳（delta Scenario「无素材即整块消失」）。
import { z } from 'zod'

/** 全站英文（design D-2）：可见文案不得含中日韩 ideograph，判据与 how-it-works 同一条闸口。 */
const NO_CJK = /^[^\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]*$/

export interface TrustItem {
  /** 稳定 key（React key 与去重） */
  id: string
  /** 评价原文，≤280 字符，渲染前不改写 */
  quote: string
  /** 署名，≤60 字符（真人姓名或「姓名 · 城市」这类可核对写法） */
  author: string
  /** 可追溯出处（URL 或明确的出处描述）；缺此字段即构建失败，防臆造评价进入内容层 */
  source: string
}

const trustItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,32}$/),
  quote: z
    .string()
    .min(10, '评价原文不得为空串')
    .max(280)
    .regex(NO_CJK, '评价原文不得含 CJK 字符（全站英文）'),
  author: z
    .string()
    .min(2)
    .max(60)
    .regex(NO_CJK, '署名不得含 CJK 字符（全站英文）'),
  // 必填且不得是空串/占位串：这是「条目可追溯」这条 Scenario 的构建期落点。
  source: z
    .string()
    .min(8, '每条素材必须带可追溯的 source（缺 source 即视为臆造，直接拦截）'),
})

const trustListSchema = z.array(trustItemSchema).superRefine((list, ctx) => {
  const seen = new Set<string>()
  list.forEach((item, i) => {
    if (seen.has(item.id)) {
      ctx.addIssue({ code: 'custom', message: `社会证明条目 id 重复：${item.id}`, path: [i, 'id'] })
    }
    seen.add(item.id)
  })
})

/** 负例入口（供测试与本模块自检）：任何违反即 throw → 构建失败 */
export function assertTrustItems(raw: unknown): readonly TrustItem[] {
  return trustListSchema.parse(raw) as readonly TrustItem[]
}

/** 空数组是本单元的**预期终态**（不是待补的占位）：无素材 ⇒ 分区整块不渲染。 */
export const TRUST_ITEMS: readonly TrustItem[] = assertTrustItems([])
