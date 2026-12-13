// 首页 = Hero 首屏 + 热门景点榜 + AI 场景卡 + 功能导航（homepage-hero / homepage-top-spots /
// homepage-ai-entry / homepage-feature-nav 四单元，均 RSC 直出；区块顺序 D-5 + 本单元规格 §2：
// 榜单紧随 Hero，因为它承载首屏之后的第一决策信息）。
// 原 demo 三态页迁至 /demo（design D-5，demo-api MODIFIED delta），借 route group (home) 为
// 后续榜单等区块留共用布局位。
import { Suspense } from 'react'
import { HeroSection } from '@/components/home/hero-section'
import { AiSceneCards } from '@/components/home/ai-scene-cards'
import { FeatureNav } from '@/components/home/feature-nav'
import { SpotsRanking } from '@/components/home/spots-ranking'
import { HomeBlockSkeleton } from '@/components/home/block-skeleton'
import { HERO_CONTENT } from '@/content/hero.config'
import { HOME_ANCHORS } from '@/lib/home-anchors'

export default function HomePage() {
  return (
    <>
      <HeroSection content={HERO_CONTENT} />
      {/* 区块级 Suspense（design D-1）：取数中的骨架只影响本区块，Hero 与下方区块照常先 flush。 */}
      <Suspense fallback={<HomeBlockSkeleton blockId={HOME_ANCHORS.TOP_SPOTS} />}>
        <SpotsRanking />
      </Suspense>
      <AiSceneCards />
      <FeatureNav />
    </>
  )
}
