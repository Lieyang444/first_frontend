// 首页改版单元：亮点区块（"功能介绍 + 亮点展示"）的文案单一来源，
// 沿用 hero.config / feature-nav 的构建期 zod 校验口径——非法配置在构建/CI 即失败。
// 纪律：文案只描述**本仓库已交付**的能力（榜单聚合、双语问答、场景预置问题），
// 不写未交付的性能指标与承诺（避免页面比代码先长大）。
import { z } from 'zod'
import { Flame, Languages, Route as RouteIcon, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { AI_SCENES } from '@/content/ai-scenes'

export interface Highlight {
  id: 'instant' | 'bilingual' | 'ranked' | 'companion'
  /** ≤32 字符（D-1c：英文卡题比中文长，旧的 14 字上限拦下 "Why ask it directly"） */
  title: string
  /** ≤128 字符 */
  desc: string
  /** 装饰性 lucide 图标（渲染处 aria-hidden） */
  icon: LucideIcon
  /** Tailwind 渐变类名（palette 令牌名，非硬编码色值，同 hero fallbackGradient 口径） */
  accent: string
}

export interface HeroStat {
  id: 'spots' | 'window' | 'scenes'
  value: string
  /** ≤16 字符（D-1c：定稿 "Rolling window" 14 字会顶破旧的 12 字上限） */
  label: string
}

const highlightSchema = z.object({
  id: z.enum(['instant', 'bilingual', 'ranked', 'companion']),
  title: z.string().min(2).max(32),
  desc: z.string().min(10).max(128),
  icon: z.custom<LucideIcon>((v) => v != null),
  accent: z.string().min(1),
})

const heroStatSchema = z.object({
  id: z.enum(['spots', 'window', 'scenes']),
  value: z.string().min(1).max(6),
  label: z.string().min(2).max(16),
})

// 卡面文案为 redesign-homepage-overseas-market design D-1d 英文定稿；纪律不变：
// 只描述本仓库已交付的能力（榜单聚合、双语直答、场景预置问题）。
export const HIGHLIGHTS: Highlight[] = highlightSchema.array().parse([
  {
    id: 'instant',
    title: 'Answers, not link dumps',
    desc: 'Turns “what documents do I need?” into steps you can follow, not ten forum threads to assemble yourself.',
    icon: Zap,
    accent: 'from-brand-ink-c to-brand-ink-a',
  },
  {
    id: 'bilingual',
    title: 'Think in your own language',
    desc: 'Ask in English, get the answer in English. Menus, tickets and signs go in exactly as they are.',
    icon: Languages,
    accent: 'from-brand-ink-a to-brand-ink-b',
  },
  {
    id: 'ranked',
    title: 'Ranking from real views',
    desc: 'The Top 10 is ordered by views over the last 7 days; editorial slots are inserted and labelled.',
    icon: Flame,
    accent: 'from-brand-ink-glow to-brand-ink-b',
  },
  {
    id: 'companion',
    title: 'Before you fly, after you land',
    desc: 'Plan the trip first, then keep asking about taxis and menus once you arrive — one running thread.',
    icon: RouteIcon,
    accent: 'from-brand-ink-a to-brand-ink-c',
  },
])

// value 与站内事实同源，不是编造的营销数字：10 = 榜单容量（content/top-spots.ts），
// 7 = 后端聚合窗口（V1 迁移的 views_7d 列），6 = AI_SCENES 实际条数（直接取长度，不手抄）。
export const HERO_STATS: HeroStat[] = heroStatSchema.array().parse([
  { id: 'spots', value: '10', label: 'Top spots' },
  { id: 'window', value: '7 days', label: 'Rolling window' },
  { id: 'scenes', value: String(AI_SCENES.length), label: 'Question scenes' },
])

export const HIGHLIGHTS_TITLE = 'Why ask it directly'
export const HIGHLIGHTS_SUBTITLE = 'Four things the homepage does instead of sending you back to more articles'
