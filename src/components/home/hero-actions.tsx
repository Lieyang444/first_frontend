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
        <Button asChild size="lg" className="w-full min-h-11 text-base sm:w-auto">
          <Link href={primaryCta.href}>{primaryCta.label}</Link>
        </Button>
      ) : null}
      {secondaryCta ? (
        <a
          href={`#${secondaryCta.anchorId}`}
          className="inline-flex min-h-11 items-center justify-center px-2 text-base font-medium text-white/90 underline-offset-4 hover:underline"
        >
          {secondaryCta.label}
        </a>
      ) : null}
    </div>
  )
}
