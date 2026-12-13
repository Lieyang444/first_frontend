// 首页改版单元：亮点区块（RSC，零取数、SSR 直出），补齐标准首页的"功能介绍/亮点展示"位。
// 沿用 ai-scene-cards 的区块骨架：容器 id 取 HOME_ANCHORS、SectionHeader 复用、
// h2 由 SectionHeader 持有（页面唯一 h1 仍在 Hero），装饰性 lucide 图标一律 aria-hidden。
// 卡面文案纪律见 content/highlights.ts：只写已交付能力，渐变类名来自配置而非硬编码色值。
import { cn } from '@/lib/utils'
import { HOME_ANCHORS } from '@/lib/home-anchors'
import { SectionHeader } from '@/components/home/section-header'
import { HIGHLIGHTS, HIGHLIGHTS_SUBTITLE, HIGHLIGHTS_TITLE, type Highlight } from '@/content/highlights'

function HighlightCard({ item, index }: { item: Highlight; index: number }) {
  const Icon = item.icon
  return (
    <li className="fx-lift fx-ring-hover group flex h-full flex-col gap-3 rounded-2xl border border-border/60 bg-card/80 p-5">
      <span
        className={cn(
          'grid size-11 place-items-center rounded-xl bg-linear-to-br text-white shadow-lg shadow-brand-a/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110',
          item.accent,
        )}
      >
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h3 className="font-heading text-base font-semibold tracking-tight text-foreground">
        {item.title}
      </h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
      <span aria-hidden="true" className="mt-auto pt-2 text-xs font-semibold tracking-widest text-muted-foreground/50">
        {String(index + 1).padStart(2, '0')}
      </span>
    </li>
  )
}

export function HighlightGrid() {
  return (
    // overflow-hidden 是硬要求：fx-orb-aurora 的关键帧会平移光晕，本区块宽度受 max-w-6xl 约束，
    // 不裁掉会在移动端把文档撑出横向滚动条（实测 417px 视口溢出 27px）。
    <section
      id={HOME_ANCHORS.HIGHLIGHTS}
      className="relative isolate mx-auto w-full max-w-6xl overflow-hidden px-4 py-12 sm:px-6 sm:py-16"
    >
      <div aria-hidden="true" className="fx-orb fx-orb-aurora -top-10 right-0 h-56 w-72 bg-brand-a/12" />
      <SectionHeader title={HIGHLIGHTS_TITLE} subtitle={HIGHLIGHTS_SUBTITLE} />
      <ul aria-label="Product highlights" className="relative mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map((item, i) => (
          <HighlightCard key={item.id} item={item} index={i} />
        ))}
      </ul>
    </section>
  )
}
