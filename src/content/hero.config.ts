// homepage-hero 规格 §3：Hero 全部文案/资源为构建期常量，模块加载即 zod parse——
// 非法配置在构建/CI 即失败，无降级渲染路径。改文案 = 一次代码提交。
import { z } from 'zod'
import type { StaticImageData } from 'next/image'
import heroDesktop from '@/assets/hero-desktop.webp'
import { AI_CTA } from '@/content/ai-scenes'
import { HOME_ANCHORS } from '@/lib/home-anchors'
import { ROUTES, type Route } from '@/lib/routes'

export interface HeroContent {
  /** ≤60 字符；渲染为页面唯一 h1 */
  title: string
  /** ≤160 字符；p 标签 */
  subtitle: string
  primaryCta: {
    /** ≤24 字符；品牌定稿文案，vitest 快照锁定（与 ai-entry 的 AI_CTA 快照互锁） */
    label: string
    href: Route
  }
  /** 可选；不配置则整条次级引导不渲染 */
  secondaryCta?: {
    /** ≤20 字符 */
    label: string
    /** 默认 "top-spots"；仅允许 [a-z0-9-]{1,64} */
    anchorId: string
  }
  background: {
    /** 建议 1366w 源图（占位期为 ffmpeg 生成渐变，替换成本 = 换下面一行 import） */
    desktopSrc: StaticImageData
    /** 可选；缺省时用 desktopSrc + sizes 裁切 */
    mobileSrc?: StaticImageData
    /** 描述性文案，禁止空串（装饰性场景应改传渐变而非图片） */
    alt: string
  }
  /** Tailwind 渐变类名字符串（只允许语义令牌类，色值集中在 globals.css，见 design D-4） */
  fallbackGradient: string
}

const heroContentSchema = z.object({
  title: z.string().min(1).max(60),
  subtitle: z.string().min(1).max(160),
  primaryCta: z.object({
    label: z.string().min(1).max(24),
    // href 值收紧为 ROUTES 值联合；元组随 ROUTES 扩充逐一登记
    href: z.enum([ROUTES.AI_CHAT] as [Route, ...Route[]]),
  }),
  secondaryCta: z
    .object({
      label: z.string().min(1).max(20),
      anchorId: z.string().regex(/^[a-z0-9-]{1,64}$/),
    })
    .optional(),
  background: z.object({
    // 资源导入的形态由 Next 类型（StaticImageData）在编译期保证；
    // vitest 下 vite 把资产解析为 URL 字符串，故结构校验只查"字段存在"。
    desktopSrc: z.unknown(),
    mobileSrc: z.unknown().optional(),
    alt: z.string().min(1),
  }),
  fallbackGradient: z.string().min(1),
})

export function assertHeroContent(raw: unknown): HeroContent {
  return heroContentSchema.parse(raw) as HeroContent
}

// title/subtitle/primaryCta/品牌标语为 redesign-homepage-overseas-market design D-1b
// 英文定稿（人从候选中选定 A 案，逐字照录，AI 不再自改品牌语）；后续改品牌视觉只换背景图。
export const HERO_CONTENT: HeroContent = assertHeroContent({
  title: 'Travel in China without the friction',
  subtitle:
    'Visas, payments, trains, SIM cards — get an answer in seconds instead of a day of forum threads.',
  // ai-entry 规格 §3"import 而非复制"：CTA 三要素契约来自 AI_CTA（规格 §1 契约拥有者）。
  // href 保持纯路由不带 ?q=（design D-1：presetQuestion 是否由 CTA 携带属产品决策）。
  primaryCta: {
    label: AI_CTA.label,
    href: AI_CTA.href,
  },
  secondaryCta: {
    label: 'Browse top spots',
    anchorId: HOME_ANCHORS.TOP_SPOTS,
  },
  background: {
    desktopSrc: heroDesktop,
    alt: 'Soft daylight gradient, a stylized backdrop for planning a trip to China',
  },
  // 浅色化（redesign-homepage-overseas-market D-4）：由 palette 类名 from-sky-600 to-indigo-700
  // 改为语义令牌类，深底渐变不再与"浅底深字"主视觉冲突，且色值只可能在 globals.css 里变。
  fallbackGradient: 'from-surface-hero to-surface-hero-alt',
})
