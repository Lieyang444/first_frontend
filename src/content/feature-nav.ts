// add-homepage-feature-nav 规格 §2：功能导航三卡契约的唯一拥有者（同 ai-scenes 先例）。
// 全部构建期常量，zod parse 于模块加载执行——非法配置在构建/CI 即失败，无降级渲染路径。
// 改文案/图标 = 一次代码提交（本文件单点）；redesign-homepage-overseas-market 起卡面
// 文案为该单元 design D-1d 英文定稿，快照只锁结构不锁文案。
import { z } from 'zod'
import { Users, MapPin, Bot } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ROUTES, type Route } from '@/lib/routes'
import { FEATURES } from '@/lib/features'

/** D-2：开关键收紧到 FEATURES 键并集 'ALWAYS'（恒真逃生门，不进 FEATURES） */
export type FeatureKey = keyof typeof FEATURES | 'ALWAYS'

export interface FeatureNavCard {
  /** 封闭联合：新增卡须同步扩展本联合并更新规格 §2（防配置漂移，同 AiScene.id 先例） */
  id: 'community' | 'guides' | 'ai'
  /** 卡标题，2–16 字符（D-1c：英文卡题 "AI Assistant" 会顶破旧的 8 字上限） */
  title: string
  /** 副文案，5–64 字符；与标题拼接为链接可访问名（design D-6） */
  subtitle: string
  /** 装饰性 lucide 图标（渲染处 aria-hidden） */
  icon: LucideIcon
  /** 站内路由，类型收紧到 Route 联合（规格 §2；目标页未交付 404 属预期，D-1） */
  href: Route
  /** 可见性开关；ALWAYS 恒真 */
  flag: FeatureKey
}

const ROUTE_VALUES = Object.values(ROUTES) as [Route, ...Route[]]

const cardSchema = z.object({
  id: z.enum(['community', 'guides', 'ai']),
  title: z.string().min(2).max(16),
  subtitle: z.string().min(5).max(64),
  icon: z.custom<LucideIcon>((v) => v != null),
  href: z.enum(ROUTE_VALUES),
  flag: z.enum(['AI_CHAT', 'ALWAYS']),
})

const cardListSchema = z
  .array(cardSchema)
  .length(3, { message: 'FEATURE_NAV_CARDS 长度恒为 3（规格 §2）' })
  .superRefine((list, ctx) => {
    const seen = new Set<string>()
    list.forEach((c, i) => {
      if (seen.has(c.id)) {
        ctx.addIssue({ code: 'custom', message: `导航卡 id 重复：${c.id}`, path: [i, 'id'] })
      }
      seen.add(c.id)
    })
  })

/** 负例入口（供测试与本模块自检）：任何违反即 throw → 构建失败 */
export function assertFeatureNavCards(raw: unknown): readonly FeatureNavCard[] {
  return cardListSchema.parse(raw) as readonly FeatureNavCard[]
}

// 声明序 = 渲染序（规格 §1：社区→攻略→AI），AI 卡复用既有 ROUTES.AI_CHAT（D-1：
// 规格 §2 的 /ai 系举例措辞，稳态以 routes.ts 为唯一来源）。
// 文案为 redesign-homepage-overseas-market design D-1d 英文定稿（卡题逐字取 D-1d 表）。
export const FEATURE_NAV_CARDS: readonly FeatureNavCard[] = assertFeatureNavCards([
  {
    id: 'community',
    title: 'Community',
    subtitle: 'Ask people who have already made the trip',
    icon: Users,
    href: ROUTES.COMMUNITY,
    flag: 'ALWAYS',
  },
  {
    id: 'guides',
    title: 'Guides',
    subtitle: 'Practical notes on visas, transport and routes',
    icon: MapPin,
    href: ROUTES.GUIDES,
    flag: 'ALWAYS',
  },
  {
    id: 'ai',
    title: 'AI Assistant',
    subtitle: 'Ask anything, get an answer you can act on',
    icon: Bot,
    href: ROUTES.AI_CHAT,
    flag: 'AI_CHAT',
  },
])

/**
 * D-4：flag 过滤纯函数——保持声明序；ALWAYS 恒真；0 卡时 console.warn 恰一次
 * （渲染层拿空数组返回 null，警告归本函数，测试表驱动即可覆盖）。
 * features 参数显式声明为 boolean 值类型（FEATURES 的 as const 字面量类型会挡 false 注入）。
 */
export function visibleNavCards(
  cards: readonly FeatureNavCard[] = FEATURE_NAV_CARDS,
  features: { readonly AI_CHAT: boolean } = FEATURES,
): readonly FeatureNavCard[] {
  const visible = cards.filter((c) => c.flag === 'ALWAYS' || features[c.flag])
  if (visible.length === 0) {
    console.warn('[feature-nav] 全部功能导航卡被 flag 关闭，区块将不渲染（检查 FEATURES 配置）')
  }
  return visible
}

const SPAN = 'md:col-span-2 lg:col-span-1'

/**
 * D-3：3-2-1 网格补位纯函数——容器类恒 `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3`；
 * 仅两种情形补位：3 卡 md 档末位第二行通栏（lg 三列满行撤销）；1 卡通栏居中。
 */
export function gridItemClass(total: number, index: number): string {
  return (total === 3 && index === 2) || total === 1 ? SPAN : ''
}
