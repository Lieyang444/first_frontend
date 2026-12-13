// add-homepage-top-spots 规格 §5/§6：名次徽章。可见的是数字，读屏播报"第 x 名"
// —— 裸数字对读屏用户没有语义（规格 §5）。导出供 hot-posts 复用（规格 §6）。
interface RankBadgeProps {
  rank: number
}

export function RankBadge({ rank }: RankBadgeProps) {
  return (
    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
      <span aria-hidden="true">{rank}</span>
      <span className="sr-only">{`Rank ${rank}`}</span>
    </span>
  )
}
