// 首页改版单元：全站页脚（RSC，零取数、零 JS）。
// 层级纪律：h1 由 HeroSection 独占，页脚分组标题用 h3（页面已有 h2 区块标题）。
// 链接纪律：全部经 navHref() 派生，AI 相关链接随 FEATURES.AI_CHAT 摘除（含因此变空的分组）。
import Link from 'next/link'
import type { ComponentType, CSSProperties } from 'react'
import { Compass } from 'lucide-react'
import { BRAND, FOOTER_SOCIAL, type SocialIconKey, navHref, visibleFooterGroups } from '@/content/nav.config'

/** GitHub 标识（Octicon mark-github）：品牌图形不在 lucide 图标集内，故就地内联。 */
function GithubMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className={className}>
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.69 1.88 3.87 1.36 0 .74.01 1.47.01 1.6 0 .21-.15.45-.55.38A8.013 8.013 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  )
}

/** 语义键 → 图形；新增社链时在 nav.config 加条目并在此补一个键即可（缺键在类型期即报错）。 */
const SOCIAL_ICONS: Record<SocialIconKey, ComponentType<{ className?: string }>> = {
  github: GithubMark,
}

export function SiteFooter() {
  const groups = visibleFooterGroups()
  // RSC 服务端求值，不存在 hydration 比较；年份随构建/渲染时更新，不硬编码。
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/10 bg-slate-950 text-white">
      <div
        aria-hidden="true"
        className="fx-orb fx-orb-aurora -bottom-24 left-1/4 h-64 w-72 bg-brand-a/25"
      />
      <div
        aria-hidden="true"
        className="fx-orb fx-orb-aurora -right-16 -top-16 h-56 w-56 bg-brand-b/20"
        style={{ '--fx-aurora-duration': '22s' } as CSSProperties}
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
          <div className="flex max-w-sm flex-col gap-4">
            <Link
              href="/"
              className="group flex items-center gap-2.5 self-start rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-brand-c via-brand-a to-brand-b shadow-lg shadow-brand-a/30">
                <Compass
                  aria-hidden="true"
                  className="size-5 text-white transition-transform duration-500 group-hover:rotate-90"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-semibold tracking-tight">{BRAND.name}</span>
                <span className="text-[11px] text-white/55">{BRAND.tagline}</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-white/60">
              Get the plan sorted before you fly, and the answer in the moment once you land. Ask in
              your own language.
            </p>
            <ul aria-label="External links" className="flex items-center gap-2">
              {FOOTER_SOCIAL.map((item) => {
                const Icon = SOCIAL_ICONS[item.icon]
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="fx-lift grid size-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition-colors hover:border-white/20 hover:text-white"
                    >
                      {/* 图形自带 aria-hidden（链接的可访问名由下面的 sr-only 提供） */}
                      <Icon className="size-5" />
                      <span className="sr-only">{item.label} (opens in a new tab)</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>

          {groups.map((group) => (
            <nav key={group.id} aria-label={group.title}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-white/40">
                {group.title}
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={navHref(link.target)}
                      className="group inline-flex min-h-8 items-center gap-1.5 text-sm text-white/65 transition-colors hover:text-white"
                    >
                      <span className="h-px w-0 bg-brand-c transition-all duration-300 group-hover:w-3.5" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <p>Demo project · the ranking comes from a local development seed, not real traffic.</p>
        </div>
      </div>
    </footer>
  )
}
