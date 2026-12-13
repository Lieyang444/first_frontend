// redesign-homepage-overseas-market（homepage-trust ADDED 需求 1）：首页「使用流程」分区
// （RSC，零取数、SSR 直出）。步骤数据单源在 content/how-it-works.ts，构建期 zod 已 parse，
// 本文件只负责语义与视觉：区块 id 取 HOME_ANCHORS.HOW_IT_WORKS、h2 由 SectionHeader 持有
// （页面唯一 h1 仍在 Hero）、步骤用 <ol> 承载（有先后语义，不用 <ul>）。
// 位置纪律：插在亮点区块之后，不移动任何既有区块的 id 与相对次序（delta 需求 1 末句）。
import { HOME_ANCHORS } from '@/lib/home-anchors'
import { SectionHeader } from '@/components/home/section-header'
import { HOW_IT_WORKS, type HowItWorksStep } from '@/content/how-it-works'

function StepCard({ step, index }: { step: HowItWorksStep; index: number }) {
  return (
    <li className="fx-lift fx-ring-hover flex h-full flex-col gap-2 rounded-2xl border border-border/60 bg-card/80 p-5">
      {/* 序号是装饰：顺序的可访问语义由 <ol> 本身提供，避免读屏重复播报 */}
      <span
        aria-hidden="true"
        className="grid size-8 place-items-center rounded-xl bg-linear-to-br from-brand-c via-brand-a to-brand-b text-sm font-semibold text-white shadow-lg shadow-brand-a/25"
      >
        {index + 1}
      </span>
      <h3 className="font-heading text-base font-semibold tracking-tight text-foreground">
        {step.title}
      </h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
    </li>
  )
}

export function HowItWorks() {
  return (
    // overflow-hidden 同亮点区块：fx-orb 关键帧会平移光晕，不裁掉会在移动端撑出横向滚动。
    <section
      id={HOME_ANCHORS.HOW_IT_WORKS}
      className="relative isolate mx-auto w-full max-w-6xl overflow-hidden px-4 py-12 sm:px-6 sm:py-16"
    >
      <div aria-hidden="true" className="fx-orb fx-orb-aurora -bottom-12 left-0 h-56 w-72 bg-brand-b/12" />
      <SectionHeader title={HOW_IT_WORKS.title} subtitle={HOW_IT_WORKS.subtitle} />
      <ol className="relative mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS.steps.map((step, i) => (
          <StepCard key={step.id} step={step} index={i} />
        ))}
      </ol>
    </section>
  )
}
