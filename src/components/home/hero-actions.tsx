// 规格 §3：主 CTA 经 shadcn/ui Button `asChild` 包 next/link（Slot 合并为单一 <a>，
// hover 即 prefetch）；移动端通栏、触达区域 ≥44px（min-h-11 = 2.75rem）。
// 次级引导是纯页内锚点 <a>：无路由变化、无新增请求（#top-spots 未挂载时点击天然无 JS 报错）。
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FEATURES } from '@/lib/features'
import type { HeroContent } from '@/content/hero.config'

type HeroActionsProps = Pick<HeroContent, 'primaryCta' | 'secondaryCta'>

export function HeroActions({ primaryCta, secondaryCta }: HeroActionsProps) {
  return (
    <div className="flex w-full max-w-md flex-col items-stretch gap-4 sm:max-w-none sm:flex-row sm:items-center">
      {/* ai-entry 规格 §3 异常路径 4：与 AiSceneCards 消费同一 flag，同开同关 */}
      {FEATURES.AI_CHAT ? (
        <Button
          asChild
          size="lg"
          // 主 CTA 走 brand-ink 渐变（三段端点承 --fx-on-brand 文本 ≥4.5:1，contrast.test 实算），
          // 与顶栏 CTA 同一支视觉语言；shadcn 默认 bg-primary 也能读，但会显得与品牌脱节。
          className="fx-sheen w-full min-h-11 border-0 bg-linear-to-r from-brand-ink-a to-brand-ink-b text-base text-on-brand shadow-lg shadow-brand-ink-a/25 hover:opacity-95 sm:w-auto"
        >
          <Link href={primaryCta.href}>{primaryCta.label}</Link>
        </Button>
      ) : null}
      {secondaryCta ? (
        <a
          href={`#${secondaryCta.anchorId}`}
          className="inline-flex min-h-11 items-center justify-center px-2 text-base font-medium text-ink-muted underline-offset-4 outline-none hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-brand-ink-a/70"
        >
          {secondaryCta.label}
        </a>
      ) : null}
    </div>
  )
}
