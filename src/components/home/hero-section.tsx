// HeroSection（RSC）= Hero 区块唯一对外入口（规格 §3）。除 HeroContent 外不提供
// 额外 Props，避免样式旁路；运行态文案超限由 line-clamp 兜底，容器 overflow-hidden 防横向溢出。
import { HeroBackground } from './hero-background'
import { HeroActions } from './hero-actions'
import type { HeroContent } from '@/content/hero.config'

export function HeroSection({ content }: { content: HeroContent }) {
  const { title, subtitle, primaryCta, secondaryCta, background, fallbackGradient } = content
  return (
    <section className="relative isolate flex min-h-[85svh] items-center overflow-hidden">
      <HeroBackground background={background} fallbackGradient={fallbackGradient} />
      <div className="relative mx-auto w-full max-w-6xl px-6 py-20 md:px-10">
        <div className="flex max-w-2xl flex-col items-start gap-6">
          <h1 className="line-clamp-2 text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">
            {title}
          </h1>
          <p className="line-clamp-3 text-base text-white/85 md:text-xl">{subtitle}</p>
          <HeroActions primaryCta={primaryCta} secondaryCta={secondaryCta} />
        </div>
      </div>
    </section>
  )
}
