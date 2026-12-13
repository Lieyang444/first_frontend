// homepage-ai-entry 规格 §4：AI 场景卡与 CTA 契约的唯一拥有者。全部构建期常量，
// zod parse 于模块加载执行——非法配置在构建/CI 即失败，无降级渲染路径。
// 改文案/图标 = 一次代码提交（本文件单点）。A4 债务：6 场景清单与中文文案为暂定稿，
// 1.3 定稿后仅替换 AI_SCENES/AI_CTA 字面量（快照只锁 AI_CTA.label）。
import { z } from 'zod'
import { Stamp, Map, Train, CreditCard, Languages, PhoneCall } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { AI_QUERY_PARAM, ROUTES, type Route } from '@/lib/routes'

export interface AiScene {
  /** 封闭联合：新增场景须同步扩展本联合并更新规格 §4（防配置漂移） */
  id: 'visa' | 'itinerary' | 'transport' | 'payment' | 'language' | 'emergency'
  /** 场景名，2–8 字符，渲染单行 */
  label: string
  /** lucide 图标组件，装饰性（渲染处 aria-hidden） */
  icon: LucideIcon
  /** 预置问题 5–200 字符；作为 ?q= 参数值，两行 line-clamp */
  presetQuestion: string
}

export interface AiCta {
  /** 恒为 "Stuck in China? Ask now"（vitest 快照锁定；hero.config import 同源） */
  label: string
  href: Route
  /** 首问示例，≤200 字符；Hero 是否携带见 design D-1（当前不携带） */
  presetQuestion: string
}

/** 规格 §3：?q= 经 URLSearchParams 序列化（空格→+ 与 %20 均合法，测试做往返断言不锁形态） */
export function sceneHref(scene: AiScene): string {
  const params = new URLSearchParams({ [AI_QUERY_PARAM]: scene.presetQuestion })
  return `${ROUTES.AI_CHAT}?${params.toString()}`
}

const URL_MAX_BYTES = 2048

const sceneSchema = z.object({
  id: z.enum(['visa', 'itinerary', 'transport', 'payment', 'language', 'emergency']),
  label: z.string().min(2).max(8),
  // lucide 图标为 forwardRef 对象/函数组件；运行时只保证"非空组件引用"，
  // 类型收紧由 AiScene.icon: LucideIcon 在编译期完成（同 hero.config 的 z.unknown 先例）
  icon: z.custom<LucideIcon>((v) => v != null),
  presetQuestion: z.string().min(5).max(200),
})

const sceneListSchema = z
  .array(sceneSchema)
  .length(6, { message: 'AI_SCENES 长度恒为 6（规格 §4）' })
  .superRefine((list, ctx) => {
    const seen = new Set<string>()
    list.forEach((scene, i) => {
      if (seen.has(scene.id)) {
        ctx.addIssue({ code: 'custom', message: `场景 id 重复：${scene.id}`, path: [i, 'id'] })
      }
      seen.add(scene.id)
      // 2048 守卫量 href 全量字节（规格"URL 总长"，design D-6）
      const bytes = new TextEncoder().encode(sceneHref(scene)).length
      if (bytes > URL_MAX_BYTES) {
        ctx.addIssue({
          code: 'custom',
          message: `场景 ${scene.id} 的 href 超过 ${URL_MAX_BYTES} 字节（实际 ${bytes}）`,
          path: [i, 'presetQuestion'],
        })
      }
    })
  })

const ctaSchema = z.object({
  label: z.string().min(1).max(24),
  href: z.enum([ROUTES.AI_CHAT] as [Route, ...Route[]]),
  presetQuestion: z.string().min(5).max(200),
})

/** 负例入口（供测试与本模块自检）：任何违反即 throw → 构建失败 */
export function assertAiScenes(raw: unknown): readonly AiScene[] {
  return sceneListSchema.parse(raw) as readonly AiScene[]
}

export function assertAiCta(raw: unknown): AiCta {
  return ctaSchema.parse(raw) as AiCta
}

// 图标取 lucide 可用集（Passport/Itinerary 在 1.x 不存在，explore 实测）
export const AI_SCENES: readonly AiScene[] = assertAiScenes([
  {
    id: 'visa',
    label: '签证材料',
    icon: Stamp,
    presetQuestion: '第一次申请中国旅游签证，需要准备哪些材料？',
  },
  {
    id: 'itinerary',
    label: '行程规划',
    icon: Map,
    presetQuestion: '7 天时间怎么规划北京和西安的行程?',
  },
  {
    id: 'transport',
    label: '交通出行',
    icon: Train,
    presetQuestion: '外国护照怎么在网上购买中国高铁票？',
  },
  {
    id: 'payment',
    label: '支付',
    icon: CreditCard,
    presetQuestion: '外国银行卡在中国哪些地方能刷, 哪些只能扫码?',
  },
  {
    id: 'language',
    label: '语言',
    icon: Languages,
    presetQuestion: '点菜时怎么向服务员说明我不吃辣？',
  },
  {
    id: 'emergency',
    label: '紧急求助',
    icon: PhoneCall,
    presetQuestion: '遇到紧急情况应该拨打哪些电话, 怎么报警?',
  },
])

export const AI_CTA: AiCta = assertAiCta({
  label: 'Stuck in China? Ask now',
  href: ROUTES.AI_CHAT,
  presetQuestion: '我第一次来中国旅行，应该先搞定签证、支付还是交通？',
})
