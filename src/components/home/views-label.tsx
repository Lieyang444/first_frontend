// add-homepage-top-spots 规格 §3/§6：阅读数展示格式化的唯一出口。
// 榜单与热帖两榜 MUST 复用本件（规格 §6 同源要求），避免同一数字在页面两处出现两种写法。

/**
 * < 10000 用千分位；≥ 10000 折算为 `K`、≥ 1000000 折算为 `M`，均**向下**取整到一位小数
 * （向下而非四舍五入：12999 显示 12.9K，不给"接近 13.0K"的虚高，规格 §3）。
 * redesign-homepage-overseas-market（homepage-top-spots MODIFIED）：只把中文数量词"万"
 * 换成海外读者可读的 K/M，缩写阈值、向下取整方向与一位小数三点语义不变。
 * 非法/缺失输入返回空串而不是 NaN —— 契约里 views_7d 虽 required，但脏数据防御不应产出可见 NaN。
 */
export function formatViews(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return ''
  const n = Math.trunc(value)
  if (n < 10_000) return n.toLocaleString('en-US')
  if (n < 1_000_000) return `${(Math.floor(n / 100) / 10).toFixed(1)}K`
  return `${(Math.floor(n / 100_000) / 10).toFixed(1)}M`
}

interface ViewsLabelProps {
  value: number | null | undefined
  className?: string
}

/** 等宽数字，避免榜单刷新时数字宽度跳动；单位词 "views" 让缩写数字对英文读者不自明。 */
export function ViewsLabel({ value, className }: ViewsLabelProps) {
  const text = formatViews(value)
  if (!text) return null
  return (
    <span className={`tabular-nums text-sm text-muted-foreground ${className ?? ''}`}>
      {text}
      <span className="text-muted-foreground/80"> views</span>
    </span>
  )
}
