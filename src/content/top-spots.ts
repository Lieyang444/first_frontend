// add-homepage-top-spots 规格 §4/§6：热门景点榜单的消费侧类型、脏数据规范化与断点常量。
// 字段名与 contracts/home-ranking.openapi.yaml 逐项镜像（手写类型的过渡偏离，design D-3；
// 由 __tests__/top-spots-contract.test.ts 强制，codegen 落地后本文件的镜像测试被取代）。
import { z } from 'zod'
import { SPOT_DETAIL_PREFIX } from '@/lib/routes'

/** 契约 properties 的镜像清单（含 RankedFields 的 rank/source）。 */
export const TOP_SPOT_FIELDS = [
  'rank',
  'source',
  'spot_id',
  'title',
  'title_en',
  'cover_url',
  'views_7d',
] as const

/** 契约 required 并集；cover_url 与 title_en 在契约里非 required 且 nullable，故不在此列。 */
export const TOP_SPOT_REQUIRED = ['rank', 'source', 'spot_id', 'title', 'views_7d'] as const

export const topSpotSchema = z.object({
  rank: z.number().int().min(1),
  source: z.enum(['auto', 'editorial']),
  spot_id: z.string().min(1),
  title: z.string().min(1),
  // 英文展示名（unify-spot-display-name-en）：契约里非 required 且 nullable，后端未交付即整体缺席。
  // 它 MUST NOT 进 required，也 MUST NOT 加 min(1)——一旦让空串/纯空白判非法，存量条目会被 safeParse
  // 整批丢弃，表现是卡片凭空减少（比降级骨架更难查）；空串一律放进来，由 normalize 归一为缺席后回退。
  title_en: z.string().nullish(),
  cover_url: z.string().nullish(),
  views_7d: z.number().int().nonnegative(),
})

export type TopSpot = z.infer<typeof topSpotSchema>

/** 榜单固定长度：契约 limit 上限 50，首页只展示 Top 10（规格 §1）。 */
export const TOP_SPOT_LIMIT = 10

export interface NormalizedTopSpots {
  items: TopSpot[]
  dropped: number
}

/** 可选展示名的归一：null / 空串 / 纯空白一律成缺席，非空去首尾空白。 */
function trimOptionalName(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

/**
 * 榜单地名（卡面标题与封面 alt）的唯一口径：上游给了 title_en 就用英文名，否则回退上游原名。
 * 这里 MUST NOT 出现任何前端自造的译名或中英文映射表——仓库没有权威英文地名来源，写死即造数据；
 * 语言切换的唯一依据是上游字段。回退判定只在本函数发生（normalize 阶段已把空白归一为缺席）。
 */
export function spotDisplayName(item: TopSpot): string {
  return trimOptionalName(item.title_en) ?? item.title
}

/**
 * 逐项 parse + 去重（同 spot_id 保留先到的编辑位/高位）+ 截断到 10。
 * 脏项只丢不炸：一条坏数据不该让整块降级（规格 §6）；空数组是正常业务态，只 warn 不 error。
 */
export function normalizeTopSpots(raw: unknown): NormalizedTopSpots {
  if (!Array.isArray(raw)) {
    console.warn('[top-spots] dropped: 响应不是数组，整批丢弃')
    return { items: [], dropped: 0 }
  }
  const items: TopSpot[] = []
  let dropped = 0
  const seen = new Set<string>()
  for (const candidate of raw) {
    const parsed = topSpotSchema.safeParse(candidate)
    if (!parsed.success) {
      dropped += 1
      continue
    }
    if (seen.has(parsed.data.spot_id)) {
      dropped += 1
      continue
    }
    seen.add(parsed.data.spot_id)
    // title_en 的 null/空串/纯空白在入库时即归一为缺席，展示层因此不必各自判空（口径单点化）。
    const item: TopSpot = { ...parsed.data, title_en: trimOptionalName(parsed.data.title_en) }
    if (items.length < TOP_SPOT_LIMIT) items.push(item)
  }
  if (dropped > 0) console.warn(`[top-spots] dropped: 丢弃 ${dropped} 条非法/重复项，保留 ${items.length} 条`)
  if (raw.length === 0) console.warn('[top-spots] empty: 后端无榜单数据，区块不渲染')
  return { items, dropped }
}

/** 移动端横滑 + 桌面栅格；类名集中在此，测试与实现读同一常量（规格 §4）。 */
export const RANKING_LIST_CLASS =
  'flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible xl:grid-cols-5'
/** 移动档靠 `w-60` 定宽横滑；进栅格后 MUST 交回宽度（`md:w-auto`），否则 240px 的卡会顶开
 *  五列档 201.6px 的轨道 —— 实测 2381px 视口下相邻卡重叠 22.4px。这个缺陷此前完全看不见：
 *  封面一直是渐变占位，两块同色渐变叠在一起没有任何视觉差异。换上真封面后才暴露。 */
export const RANKING_ITEM_CLASS = 'w-60 shrink-0 snap-start md:w-auto'

/** 封面 sizes，与 RANKING_LIST_CLASS 的三个断点一一对应（规格 §4）。
 *  口径是**容器实宽**而非视口比例：板块被 --fx-shell-max(72rem=1152px) 封顶、
 *  内边距 --fx-shell-x 在大屏固定为 2.5rem，所以视口百分比在大屏会系统性高估。
 *  - 移动档卡宽由 RANKING_ITEM_CLASS 的 w-60 固定为 240px，与视口无关，故写死 240px
 *    （原 75vw 在 767px 视口会算出 575px，为一个 240px 的盒子去取 640w 变体）。
 *  - 两列档随视口缩放，45vw 在 1000px 处 450px ≈ 实宽 452px，误差 <1%，保留。
 *  - 五列档：(1152 − 2×40 − 4×16) / 5 ≈ 202px，原 20vw 在 1920 视口高估近一倍。 */
export const COVER_SIZES = '(max-width: 767px) 240px, (max-width: 1279px) 45vw, 202px'

/** 封面占位类（null 态与加载失败态共用）。单点导出：原来 spot-card 与 spot-cover 各写一份
 *  同值字符串，靠注释维持同步，漂移了没人发现。颜色只存在于 globals.css 的 --fx-cover-missing
 *  令牌里，这里不出现任何颜色字面量（design D-4）。 */
export const COVER_PLACEHOLDER_CLASS = 'fx-cover-missing aspect-[4/3] w-full'

/** 详情页 href；id 为空白说明上游数据不可用，抛错而不是产出 /spots/ 死链（规格 §5）。 */
export function spotDetailHref(id: string): string {
  const trimmed = typeof id === 'string' ? id.trim() : ''
  if (!trimmed) throw new Error('spotDetailHref: spot_id 为空，拒绝生成死链')
  return `${SPOT_DETAIL_PREFIX}/${trimmed}`
}
