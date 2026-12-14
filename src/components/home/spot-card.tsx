// add-homepage-top-spots 规格 §4：单张榜单卡 = 整卡单链接（Card asChild 包 next/link），
// 沿用 ai-scene-cards 的先例：单一焦点目标、读屏不产生嵌套链接（design D-4 同源）。
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { RANKING_ITEM_CLASS, spotDetailHref, spotDisplayName, type TopSpot } from '@/content/top-spots'
import { RankBadge } from '@/components/home/rank-badge'
import { RecommendedBadge } from '@/components/home/recommended-badge'
import { SpotCover } from '@/components/home/spot-cover'
import { ViewsLabel } from '@/components/home/views-label'

// 与 spot-cover 的失败态同尺寸同渐变：null 与"加载失败"两态视觉一致（规格 §4）。
const PLACEHOLDER_CLASS = 'aspect-[4/3] w-full bg-gradient-to-br from-sky-200 to-indigo-300'

interface SpotCardProps {
  item: TopSpot
  /** 渲染序名次（design D-7：以数组下标为准，不信任上游 rank）；缺省回落 item.rank */
  position?: number
}

export function SpotCard({ item, position }: SpotCardProps) {
  const rank = position ?? item.rank
  // 地名唯一口径：卡面标题与封面 alt 同读一个解析结果，避免"标题英文、alt 中文"的读屏漂移。
  const name = spotDisplayName(item)
  return (
    <li className={RANKING_ITEM_CLASS}>
      {/* 首页改版单元：hover 抬升 + 渐变描边（fx-* 见 globals.css），故移除单属性的 transition-colors */}
      <Card asChild size="sm" className="fx-lift fx-ring-hover h-full overflow-hidden p-0 hover:bg-muted">
        <Link
          href={spotDetailHref(item.spot_id)}
          className="flex h-full flex-col outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          {item.cover_url ? (
            <SpotCover src={item.cover_url} alt={name} />
          ) : (
            <div data-cover="placeholder" className={PLACEHOLDER_CLASS} />
          )}
          <span className="flex flex-col gap-1.5 p-3">
            <span className="flex items-center gap-2">
              <RankBadge rank={rank} />
              {item.source === 'editorial' ? <RecommendedBadge /> : null}
            </span>
            <span className="line-clamp-2 font-medium text-foreground">{name}</span>
            <ViewsLabel value={item.views_7d} />
          </span>
        </Link>
      </Card>
    </li>
  )
}
