// add-homepage-feature-nav 规格 §1/§3：三卡功能导航区块（RSC，零取数，SSR 直出）。
// 可见性 = visibleNavCards()（AI 卡与 AiSceneCards/Hero CTA 消费同一 FEATURES.AI_CHAT，D-2；
// 0 卡渲染 null 不留空壳，warn 归纯函数）。3-2-1 补位由 gridItemClass 驱动（D-3），
// 容器类恒定供产物冒烟锁定。可访问名 = 标题+": "+副文案（D-6，sr-only 拼接；冒号随全站英文改半角）。
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { FEATURE_NAV_CARDS, gridItemClass, visibleNavCards, type FeatureNavCard } from '@/content/feature-nav'
import { HOME_ANCHORS } from '@/lib/home-anchors'

interface NavCardProps {
  card: FeatureNavCard
  spanClass: string
}

/** 整卡单链接（Card asChild 包 next/link）：单一焦点目标，沿用 SceneCard 模式（design D-4） */
function NavCard({ card, spanClass }: NavCardProps) {
  const Icon = card.icon
  return (
    <li className={spanClass}>
      {/* 首页改版单元：hover 抬升 + 渐变描边（fx-* 见 globals.css） */}
      <Card asChild size="sm" className="fx-lift fx-ring-hover h-full hover:bg-muted">
        <Link
          href={card.href}
          className="flex h-full flex-col items-start gap-2 p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Icon aria-hidden="true" className="size-6 shrink-0 text-primary" />
          <span className="font-medium text-foreground">{card.title}</span>
          {/* sr-only 半角冒号+空格：可访问名读作 "title: subtitle"，视觉不显（测试锁拼接模式不锁文案） */}
          <span className="sr-only">{': '}</span>
          <span className="text-sm text-muted-foreground">{card.subtitle}</span>
        </Link>
      </Card>
    </li>
  )
}

export function FeatureNav() {
  const cards = visibleNavCards(FEATURE_NAV_CARDS)
  if (cards.length === 0) return null
  return (
    <section id={HOME_ANCHORS.FEATURE_NAV} className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-16">
      {/* D-5：默认无 SectionHeader 标题，纯三卡（Hero/场景卡区已有导语）；
          容器类恒定串为 styling 冒烟锁定目标，gap 类只能后置 */}
      <ul
        aria-label="Feature navigation"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {cards.map((card, i) => (
          <NavCard key={card.id} card={card} spanClass={gridItemClass(cards.length, i)} />
        ))}
      </ul>
    </section>
  )
}
