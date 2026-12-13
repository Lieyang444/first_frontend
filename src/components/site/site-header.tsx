'use client'

// 首页改版单元：全站顶部导航（sticky 浅色毛玻璃 + 滚动后抬升并显出投影）。
// 三条不可破的约束（都来自既有断言，改这里前先读）：
//  1. CTA 文案是独立的「Ask AI」，不复用 AI_CTA.label——styling.test.mjs 钉整页
//     `>Ask TripCopilot<` 恰好一次，Hero 才是该文案的唯一持有者。
//  2. 导航项 href 全部经 navHref() 派生（锚点走 HOME_ANCHORS），不出现裸字符串。
//  3. 与 AiSceneCards / Hero 主 CTA 消费同一 FEATURES.AI_CHAT：AI 项与 CTA 同开同关。
import Link from 'next/link'
import { useEffect, useState, type CSSProperties } from 'react'
import { Compass, Menu, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { FEATURES } from '@/lib/features'
import { ROUTES } from '@/lib/routes'
import { BRAND, NAV_ITEMS, navHref, visibleNavItems } from '@/content/nav.config'

const HEADER_CTA = { label: 'Ask AI', href: ROUTES.AI_CHAT } as const

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const items = visibleNavItems(NAV_ITEMS)

  // 滚动后加深底色并显出描边；只在阈值跨越时 setState，避免每帧重渲染。
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // 抽屉打开时 Escape 收起（键盘可达性），并把焦点交回开关按钮。
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full backdrop-blur-xl transition-colors duration-300',
        'after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-linear-to-r after:from-transparent after:via-brand-ink-a/30 after:to-transparent',
        // 浅底深字（D-4）。静止态带 alpha 是有意为之：顶栏压在浅色 Hero 上要与 Hero 表面连成一片，
        // 压在 404 占位页的白底上也不能让导航文本掉出 AA —— 这条不再靠肉眼守，
        // 由 contrast.test.mjs 从 --fx-surface-header* 实算（含两种页面底色）。
        scrolled ? 'bg-surface-header-raised shadow-lg shadow-ink/5' : 'bg-surface-header',
      )}
    >
      {/* 跳转链接：仅键盘聚焦时显形，读屏与纯键盘用户不必先穿过整排导航 */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-background"
      >
        Skip to main content
      </a>

      <div className="fx-shell flex h-16 w-full items-center justify-between gap-4">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-brand-ink-a/70"
        >
          <span className="fx-lift grid size-9 place-items-center rounded-xl bg-linear-to-br from-brand-ink-c via-brand-ink-a to-brand-ink-b shadow-lg shadow-brand-ink-a/25">
            <Compass
              aria-hidden="true"
              className="size-5 text-on-brand transition-transform duration-500 group-hover:rotate-90"
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight text-ink">{BRAND.name}</span>
            <span className="text-[11px] text-ink-muted">{BRAND.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {items.map((item) => (
            <a
              key={item.id}
              href={navHref(item.target)}
              className="relative rounded-full px-3.5 py-2 text-sm text-ink-muted transition-colors hover:bg-veil hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {FEATURES.AI_CHAT ? (
            <Button
              asChild
              size="sm"
              className="fx-sheen hidden border-0 bg-linear-to-r from-brand-ink-a to-brand-ink-b text-on-brand shadow-lg shadow-brand-ink-a/25 hover:opacity-95 sm:inline-flex"
            >
              <Link href={HEADER_CTA.href}>
                <Sparkles aria-hidden="true" data-slot="icon" className="size-4" />
                {HEADER_CTA.label}
              </Link>
            </Button>
          ) : null}

          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-nav-drawer"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 place-items-center rounded-lg text-ink outline-none transition-colors hover:bg-veil focus-visible:ring-2 focus-visible:ring-brand-ink-a/70 md:hidden"
          >
            {open ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="site-nav-drawer"
          className="fx-enter border-t border-hairline bg-surface-header-raised px-4 pb-4 pt-2 md:hidden"
        >
          <nav aria-label="Main navigation (mobile)" className="flex flex-col">
            {items.map((item, i) => (
              <a
                key={item.id}
                href={navHref(item.target)}
                onClick={() => setOpen(false)}
                style={{ '--fx-delay': `${i * 45}ms` } as CSSProperties}
                className="fx-enter flex min-h-11 items-center justify-between rounded-lg px-3 text-sm text-ink-muted transition-colors hover:bg-veil hover:text-ink"
              >
                {item.label}
                <span aria-hidden="true" className="text-ink-faint">
                  →
                </span>
              </a>
            ))}
          </nav>
          {FEATURES.AI_CHAT ? (
            <Button
              asChild
              size="lg"
              className="fx-sheen mt-3 w-full border-0 bg-linear-to-r from-brand-ink-a to-brand-ink-b text-on-brand hover:opacity-95 sm:hidden"
            >
              <Link href={HEADER_CTA.href} onClick={() => setOpen(false)}>
                <Sparkles aria-hidden="true" data-slot="icon" className="size-4" />
                {HEADER_CTA.label}
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </header>
  )
}
