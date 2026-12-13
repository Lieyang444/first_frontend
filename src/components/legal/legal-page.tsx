// redesign-homepage-overseas-market design D-7：/privacy /terms /contact 三个承载页共用的正文外框。
// 纪律 ①：零取数、零客户端 JS——三页必须留在静态预渲染集合里（styling.test.mjs 锁
// prerender-manifest.routes 含这三条路径），因此这里 MUST NOT 出现 fetch / cookies / headers()。
// 纪律 ②：主体（运营方）信息尚未提供，页面 MUST NOT 编造主体名、地址、邮箱或适用法域；
// 缺什么就如实写"尚未提供"，见 OperatorPendingNotice。站点外框（#main 与页脚）由根布局提供。
import type { ReactNode } from 'react'

export function LegalPage({
  title,
  updatedOn,
  intro,
  children,
}: {
  title: string
  /** 本文起草日期（字面量，非取数）；改动正文时应一并更新 */
  updatedOn: string
  intro: string
  children: ReactNode
}) {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {updatedOn}</p>
      <p className="mt-6 leading-relaxed text-muted-foreground">{intro}</p>
      <div className="mt-8 flex flex-col gap-8">{children}</div>
    </article>
  )
}

export function LegalSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">{heading}</h2>
      <div className="flex flex-col gap-3 leading-relaxed text-muted-foreground">{children}</div>
    </section>
  )
}

/**
 * 主体信息缺口的如实声明。三个页面共用：缺的是"谁在运营"，不是措辞——
 * 任何看起来完整实则臆造的主体信息，都比一段坦白更有害。
 */
export function OperatorPendingNotice() {
  return (
    <aside className="rounded-2xl border border-border/60 bg-muted/50 p-5">
      <h2 className="font-heading text-sm font-semibold tracking-tight text-foreground">
        Operator details have not been published yet
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        This deployment is a demonstration project. The legal entity behind it, a location, and a
        monitored contact address were not provided to the people writing these pages, so nothing
        of the kind is stated here. A plausible-looking placeholder would read as a factual claim
        and is deliberately not invented. These pages must be rewritten with real operator details
        before the site takes any data from a real user.
      </p>
    </aside>
  )
}
