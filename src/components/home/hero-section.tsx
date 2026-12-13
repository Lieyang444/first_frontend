// HeroSection（RSC）= Hero 区块唯一对外入口（规格 §3）。除 HeroContent 外不提供
// 额外 Props，避免样式旁路；运行态文案超限由 line-clamp 兜底，容器 overflow-hidden 防横向溢出。
//
// 首页改版单元只加视觉层，不加语义：以下三条断言纪律是本文件的硬约束（改前先读 hero.test.tsx）——
//  ① 页面唯一 h1 仍只包住 {title} 整体，不能拆文本（测试锁 html 含完整 title 串）；
//  ② Hero 内 `a[href="/assistant"]` 与 `#` 锚点链接各恰好一个，故装饰层/滚动提示一律用非链接元素；
//  ③ 次级 CTA 省略时 HTML 里不能出现 `#top-spots`，滚动提示因此不能做成锚点。
// 入场 stagger 用纯 CSS 动画（fx-enter + --fx-delay），禁 JS 也照常播放，不需要 client 组件。
import { HeroBackground } from './hero-background'
import { HeroActions } from './hero-actions'
import { HERO_STATS } from '@/content/highlights'
import type { CSSProperties } from 'react'
import type { HeroContent } from '@/content/hero.config'

/** 入场延迟（毫秒）——CSS 自定义属性经 React style 传入需显式收窄类型 */
const delay = (ms: number): CSSProperties => ({ '--fx-delay': `${ms}ms` }) as CSSProperties

export function HeroSection({ content }: { content: HeroContent }) {
  const { title, subtitle, primaryCta, secondaryCta, background, fallbackGradient } = content
  return (
    <section className="relative isolate -mt-16 flex min-h-[85svh] items-center overflow-hidden pt-16">
      <HeroBackground background={background} fallbackGradient={fallbackGradient} />

      {/* 装饰层：网格纹理 + 三颗不同周期的光晕 + 底部渐隐（衔接下方浅色区块）。
          浅色底上同样的光晕会更抢眼，故不透明度比深色版收一半——氛围留着，噪声去掉。
          pointer-events-none 保证不吃卡片与 CTA 的 hover。 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="fx-grid absolute inset-0 opacity-30" />
        <div className="fx-orb fx-orb-aurora -left-24 top-6 h-72 w-72 bg-brand-c/25" />
        <div
          className="fx-orb fx-orb-aurora -right-20 top-1/3 h-80 w-80 bg-brand-glow/18"
          style={{ '--fx-aurora-duration': '24s' } as CSSProperties}
        />
        <div
          className="fx-orb fx-orb-aurora -bottom-16 left-1/3 h-72 w-96 bg-brand-b/20"
          style={{ '--fx-aurora-duration': '28s' } as CSSProperties}
        />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-transparent to-background" />
      </div>

      <div className="fx-shell py-24 md:py-36">
        <div className="flex max-w-3xl flex-col items-start gap-6">
          <p
            className="fx-enter inline-flex items-center gap-2 rounded-full border border-hairline bg-veil px-3 py-1.5 text-xs font-medium tracking-wide text-ink-muted backdrop-blur-sm"
            style={delay(0)}
          >
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-ink-c opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-brand-ink-c" />
            </span>
            Live AI answers · ask before you fly, ask once you land
          </p>

          {/* clamp 保留（homepage-hero 规格 §30 的兜底要求），但行数按 hero.config 的 zod 上限定：
              title ≤60 字符在 36px/移动宽度下最多 5 行，md 起 768px 宽度最多 3 行。
              上一版固定 2 行会把定稿标题（43 字符）直接切成 "travel…"，属真实缺陷。 */}
          <h1
            className="fx-enter fx-text-hero line-clamp-5 text-balance text-4xl font-bold leading-[1.08] tracking-tight md:line-clamp-3 md:text-6xl lg:text-7xl"
            style={delay(90)}
          >
            {title}
          </h1>

          <p className="fx-enter line-clamp-4 text-base text-ink-muted md:line-clamp-3 md:text-xl" style={delay(180)}>
            {subtitle}
          </p>

          <div className="fx-enter" style={delay(270)}>
            <HeroActions primaryCta={primaryCta} secondaryCta={secondaryCta} />
          </div>

          <ul
            aria-label="Product facts"
            className="fx-enter mt-2 flex flex-wrap items-center gap-x-8 gap-y-4"
            style={delay(360)}
          >
            {HERO_STATS.map((stat) => (
              <li key={stat.id} className="flex flex-col">
                <span className="fx-text-hero text-2xl font-semibold tracking-tight md:text-3xl">
                  {stat.value}
                </span>
                <span className="text-xs text-ink-muted">{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 滚动提示：纯装饰（见文件头纪律 ② —— 不能做成锚点链接） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-ink-faint lg:flex"
      >
        <span className="text-[11px] tracking-[0.2em]">SCROLL</span>
        <span className="fx-float block h-8 w-px bg-linear-to-b from-ink-faint to-transparent" />
      </div>
    </section>
  )
}
