// redesign-homepage-overseas-market（homepage-trust ADDED 需求 2）：社会证明分区。
// 本单元的裁决（design D-6）：**素材为空即整块不渲染**——直出 null，不输出 section、
// 不留空容器、不放骨架。理由是伪造 testimonial 属虚构事实，宁缺毋假；因此本组件的
// 渲染分支在素材到货前不可达（delta Scenario「无素材即整块消失」只锁空态）。
// 素材纪律见 content/trust.ts：每条 MUST 带可追溯 source，zod 在构建期拦住缺 source 的条目。
import { SectionHeader } from '@/components/home/section-header'
import { TRUST_ITEMS, type TrustItem } from '@/content/trust'

/** 分区标题：仅在有条目时随之渲染；措辞只陈述来源，不做规模或排名类不可核对的断言 */
const TRUST_TITLE = 'From people who made the trip'

function TrustCard({ item }: { item: TrustItem }) {
  return (
    <li className="fx-lift h-full rounded-2xl border border-border/60 bg-card/80 p-5">
      <figure className="flex h-full flex-col gap-3">
        {/* 引文不改写、不截断：content 层 zod 已限长 ≤280，视觉层不做省略号处理 */}
        <blockquote className="text-sm leading-relaxed text-foreground">“{item.quote}”</blockquote>
        <figcaption className="mt-auto flex flex-col gap-1 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80">{item.author}</span>
          {/* source 是这条素材的可核对出处；链接文案不复述引文 */}
          <a
            href={item.source}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-8 w-fit items-center underline underline-offset-2 hover:text-foreground"
          >
            Source
            <span className="sr-only"> for this quote (opens in a new tab)</span>
          </a>
        </figcaption>
      </figure>
    </li>
  )
}

export function TrustSection() {
  const items = TRUST_ITEMS
  if (items.length === 0) return null
  return (
    <section
      aria-labelledby="trust-title"
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
    >
      {/* id 挂在 header 上（SectionHeader 原生支持），section 靠 aria-labelledby 取同名 */}
      <SectionHeader id="trust-title" title={TRUST_TITLE} />
      <ul
        aria-label="Traveller quotes"
        className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {items.map((item) => (
          <TrustCard key={item.id} item={item} />
        ))}
      </ul>
    </section>
  )
}
