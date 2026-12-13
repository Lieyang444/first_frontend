// add-homepage-top-spots 规格 §3/§6：阅读数展示格式化的唯一出口。
// 榜单与热帖两榜 MUST 复用本件（规格 §6 同源要求），避免同一数字在页面两处出现两种写法。

/**
 * < 10000 用千分位；≥ 10000 折算为"万"并**向下**取整到 0.1 万
 * （向下而非四舍五入：12999 显示 1.2万，不给"接近 1.3万"的虚高，规格 §3）。
 * 非法/缺失输入返回空串而不是 NaN —— 契约里 views_7d 虽 required，但脏数据防御不应产出可见 NaN。
 */
export function formatViews(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return ''
  const n = Math.trunc(value)
  if (n < 10_000) return n.toLocaleString('en-US')
  return `${(Math.floor(n / 1_000) / 10).toFixed(1)}万`
}

interface ViewsLabelProps {
  value: number | null | undefined
  className?: string
}

/** 等宽数字，避免榜单刷新时数字宽度跳动。 */
export function ViewsLabel({ value, className }: ViewsLabelProps) {
  const text = formatViews(value)
  if (!text) return null
  return (
    <span className={`tabular-nums text-sm text-muted-foreground ${className ?? ''}`}>{text}</span>
  )
}
