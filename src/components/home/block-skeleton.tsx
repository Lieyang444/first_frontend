// add-homepage-top-spots design D-1/D-2：区块级降级骨架（RSC，零 JS）。
// 两条用途共用同一件：① page.tsx 的 <Suspense fallback>；② 区块内 catch 的降级返回。
// 关键约束：容器必须带 id —— 否则降级时 Hero 锚点悬空；定高是为了骨架被真内容替换时不产生布局位移。
// 通用于后续 hot-posts（规格 §6），故不内嵌任何榜单专属结构。
interface HomeBlockSkeletonProps {
  /** 与 HOME_ANCHORS 同源；降级态也要保住锚点 */
  blockId: string
  /** 与真实区块近似等高，替换时不推挤下方内容（D-2 的"无位移"口径） */
  height?: number
}

export function HomeBlockSkeleton({ blockId, height = 280 }: HomeBlockSkeletonProps) {
  return (
    <section
      id={blockId}
      aria-busy="true"
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-16"
    >
      <div
        data-skeleton
        style={{ height }}
        className="w-full animate-pulse rounded-xl bg-muted"
      />
      <span className="sr-only">Loading</span>
    </section>
  )
}
