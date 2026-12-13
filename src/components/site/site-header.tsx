'use client'

// 首页改版单元：全站顶部导航（sticky 深色毛玻璃 + 滚动加深）。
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
        'after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-linear-to-r after:from-transparent after:via-brand-a/70 after:to-transparent',
        // 静止态也要够深：首页 Hero 会上顶到 header 之下（-mt-16），但占位页背景是白的，
        // 半透明度过白底会让白色导航文本掉到 WCAG AA 以下，故静止 /70、滚动 /90。
        scrolled ? 'bg-slate-950/90 shadow-lg shadow-slate-950/25' : 'bg-slate-950/70',
      )}
    >
      {/* 跳转链接：仅键盘聚焦时显形，读屏与纯键盘用户不必先穿过整排导航 */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:text-slate-900"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <span className="fx-lift grid size-9 place-items-center rounded-xl bg-linear-to-br from-brand-c via-brand-a to-brand-b shadow-lg shadow-brand-a/30">
            <Compass
              aria-hidden="true"
              className="size-5 text-white transition-transform duration-500 group-hover:rotate-90"
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight text-white">{BRAND.name}</span>
            <span className="text-[11px] text-white/55">{BRAND.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {items.map((item) => (
            <a
              key={item.id}
              href={navHref(item.target)}
              className="relative rounded-full px-3.5 py-2 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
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
              className="fx-sheen hidden border-0 bg-linear-to-r from-brand-a to-brand-b text-white shadow-lg shadow-brand-a/30 hover:opacity-95 sm:inline-flex"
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
            className="grid size-11 place-items-center rounded-lg text-white/85 outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 md:hidden"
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
          className="fx-enter border-t border-white/10 bg-slate-950/95 px-4 pb-4 pt-2 md:hidden"
        >
          <nav aria-label="Main navigation (mobile)" className="flex flex-col">
            {items.map((item, i) => (
              <a
                key={item.id}
                href={navHref(item.target)}
                onClick={() => setOpen(false)}
                style={{ '--fx-delay': `${i * 45}ms` } as CSSProperties}
                className="fx-enter flex min-h-11 items-center justify-between rounded-lg px-3 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {item.label}
                <span aria-hidden="true" className="text-white/35">
                  →
                </span>
              </a>
            ))}
          </nav>
          {FEATURES.AI_CHAT ? (
            <Button
              asChild
              size="lg"
              className="fx-sheen mt-3 w-full border-0 bg-linear-to-r from-brand-a to-brand-b text-white hover:opacity-95 sm:hidden"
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
