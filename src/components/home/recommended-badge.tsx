// add-homepage-top-spots 规格 §5/§6：编辑位标记。source=editorial 才渲染。
// sr-only 说明"推荐"的来源，避免读屏用户把编辑精选误读为算法排名（规格 §5）。导出供两榜复用。
export function RecommendedBadge() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
      Editor&apos;s pick
      <span className="sr-only">, hand-picked by our editors, not an algorithmic rank</span>
    </span>
  )
}
