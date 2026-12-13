// 首页区块标题（homepage-ai-entry design D-7：本单元创建并拥有，两榜单元到货时直接复用）。
// h2 层级——页面唯一 h1 由 HeroSection 保持（规格 §5）。不做 Props 之外的抽象。
interface SectionHeaderProps {
  title: string
  subtitle?: string
  /** 供区块内锚点定位；默认不输出 */
  id?: string
}

export function SectionHeader({ title, subtitle, id }: SectionHeaderProps) {
  return (
    <header id={id} className="flex flex-col gap-2">
      {/* 首页改版单元：区块导语前的渐变小条，纯装饰（aria-hidden），不参与文案与层级 */}
      <span
        aria-hidden="true"
        className="h-1 w-10 rounded-full bg-linear-to-r from-brand-c via-brand-a to-brand-b"
      />
      <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="text-sm text-muted-foreground sm:text-base">{subtitle}</p>
      ) : null}
    </header>
  )
}
