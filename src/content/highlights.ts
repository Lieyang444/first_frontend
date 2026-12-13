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
  /** ≤14 字符 */
  title: string
  /** ≤64 字符 */
  desc: string
  /** 装饰性 lucide 图标（渲染处 aria-hidden） */
  icon: LucideIcon
  /** Tailwind 渐变类名（palette 令牌名，非硬编码色值，同 hero fallbackGradient 口径） */
  accent: string
}

export interface HeroStat {
  id: 'spots' | 'window' | 'scenes'
  value: string
  /** ≤12 字符 */
  label: string
}

const highlightSchema = z.object({
  id: z.enum(['instant', 'bilingual', 'ranked', 'companion']),
  title: z.string().min(2).max(14),
  desc: z.string().min(10).max(64),
  icon: z.custom<LucideIcon>((v) => v != null),
  accent: z.string().min(1),
})

const heroStatSchema = z.object({
  id: z.enum(['spots', 'window', 'scenes']),
  value: z.string().min(1).max(6),
  label: z.string().min(2).max(12),
})

export const HIGHLIGHTS: Highlight[] = highlightSchema.array().parse([
  {
    id: 'instant',
    title: '秒级直答，不给链接堆',
    desc: '把「签证要什么材料」拆成照着做的步骤，不必再翻十篇攻略自己拼。',
    icon: Zap,
    accent: 'from-brand-c to-brand-a',
  },
  {
    id: 'bilingual',
    title: '用你想的语言思考',
    desc: '中英双语直答，翻译不是中间层——菜单、票据、口语都能原样丢进来。',
    icon: Languages,
    accent: 'from-brand-a to-brand-b',
  },
  {
    id: 'ranked',
    title: '热度来自真实查询',
    desc: '首页 Top 10 按近 7 天查询量聚合排序，运营推荐位可插位并显式标注。',
    icon: Flame,
    accent: 'from-brand-glow to-brand-b',
  },
  {
    id: 'companion',
    title: '出发前到落地后',
    desc: '行前排行程、落地后追问打车与点单，同一个上下文不断线。',
    icon: RouteIcon,
    accent: 'from-brand-a to-brand-c',
  },
])

// value 与站内事实同源，不是编造的营销数字：10 = 榜单容量（content/top-spots.ts），
// 7 = 后端聚合窗口（V1 迁移的 views_7d 列），6 = AI_SCENES 实际条数（直接取长度，不手抄）。
export const HERO_STATS: HeroStat[] = heroStatSchema.array().parse([
  { id: 'spots', value: '10', label: '单榜热门景点' },
  { id: 'window', value: '7 天', label: '滚动热度窗口' },
  { id: 'scenes', value: String(AI_SCENES.length), label: '高频提问场景' },
])

export const HIGHLIGHTS_TITLE = '为什么直接问它'
export const HIGHLIGHTS_SUBTITLE = '四件小事做到位，行前焦虑就少一大半'
