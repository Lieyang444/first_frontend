// add-homepage-top-spots 规格 §1/§7 + design D-1/D-2：热门景点榜单（async RSC，自取数、自降级）。
// 降级走"区块内 try/catch 返回骨架"，不引入客户端 ErrorBoundary / error.js：
// error boundary 不捕获 SSR，而未包 Suspense 的 RSC 属 shell —— 上游抖动会整页降级（design D-1）。
import { SectionHeader } from '@/components/home/section-header'
import { SpotCard } from '@/components/home/spot-card'
import { HomeBlockSkeleton } from '@/components/home/block-skeleton'
import { HOME_ANCHORS } from '@/lib/home-anchors'
import { normalizeTopSpots, RANKING_LIST_CLASS, TOP_SPOT_LIMIT, type TopSpot } from '@/content/top-spots'

/** 服务端自身回连 BFF 的基址；构建期不需要，运行时由部署环境给出。 */
function selfOrigin(): string {
  return process.env.APP_ORIGIN ?? 'http://localhost:3000'
}

export async function SpotsRanking() {
  let items
  try {
    const res = await fetch(`${selfOrigin()}/api/home/top-spots?limit=${TOP_SPOT_LIMIT}`, {
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    items = normalizeTopSpots(await res.json()).items
  } catch (error) {
    // 与空态分路：空态是无数据的正常业务态（warn），这里是链路失败（error）。
    console.error('[top-spots] fetch-failed', error)
    return <HomeBlockSkeleton blockId={HOME_ANCHORS.TOP_SPOTS} />
  }

  // 空态：整块不渲染、不留占位（需求 7）。Hero 锚点因此悬空，已在 design D-9 判为可接受。
  if (items.length === 0) return null

  return (
    <section
      id={HOME_ANCHORS.TOP_SPOTS}
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-16"
    >
      <SectionHeader
        title="Top spots this week"
        subtitle="The 10 destinations travellers viewed most in the last 7 days"
      />
      <ol aria-label="Top 10 spots this week" className={`mt-6 ${RANKING_LIST_CLASS}`}>
        {items.map((item, index) => (
          // spot_id 已在 normalizeTopSpots 去重，可安全作 key
          <SpotCard key={item.spot_id} item={item} position={index + 1} />
        ))}
      </ol>
    </section>
  )
}
