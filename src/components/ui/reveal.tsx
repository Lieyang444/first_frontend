'use client'

// 首页改版单元：滚动进入视口时渐显（IntersectionObserver）。
// 渐进增强三事实，缺一不可：
//  ① SSR 直出的是 data-fx-state="idle" 的完整内容——隐藏只发生在 globals.css 的
//     `@media (scripting: enabled)` 分支内，禁 JS 与不支持该媒体特性的浏览器一律可见；
//  ② 无 IntersectionObserver 的环境直接置 shown，不做静默隐藏；
//  ③ 组件只加一个包裹 div，不改变被包区块自身的 id/语义结构（区块 id 仍由区块自己持有）。
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface RevealProps {
  children: ReactNode
  /** 入场延迟（毫秒），用于同排卡片的 stagger */
  delay?: number
  className?: string
}

export function Reveal({ children, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true)
            io.disconnect()
            break
          }
        }
      },
      // 向下提前 20% 视口触发：淡入 0.7s，若等到元素真进视口才开始，快速滚动会先看到一片空白。
      { threshold: 0, rootMargin: '0px 0px 20% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-fx-state={shown ? 'shown' : 'idle'}
      className={cn('fx-reveal', className)}
      style={{ '--fx-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  )
}
