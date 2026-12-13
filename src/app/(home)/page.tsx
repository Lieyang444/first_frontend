// 首页 = Hero 首屏 + 热门景点榜 + 亮点区块 + AI 场景卡 + 功能导航（homepage-hero /
// homepage-top-spots / homepage-ai-entry / homepage-feature-nav 四单元 + 首页改版单元的
// Highlights，均 RSC 直出；区块顺序 D-5 + 规格 §2 钉"榜单紧随 Hero"，故改版新增的亮点区块
// 插在榜单之后而不是替换它——已归档规格不动，新增区块只占新位置）。
// 原 demo 三态页迁至 /demo（design D-5，demo-api MODIFIED delta），借 route group (home) 为
// 后续榜单等区块留共用布局位。
//
// 首页改版单元：静态区块外层用 <Reveal> 做滚动渐显（渐进增强，禁 JS 可见，见 ui/reveal.tsx）；
// 榜单区块不包——它本身有 Suspense 骨架替换语义，再叠一层渐显会掩盖替换过程。
import { Suspense } from 'react'
import { HeroSection } from '@/components/home/hero-section'
import { AiSceneCards } from '@/components/home/ai-scene-cards'
import { FeatureNav } from '@/components/home/feature-nav'
import { HighlightGrid } from '@/components/home/highlight-grid'
import { HowItWorks } from '@/components/home/how-it-works'
import { TrustSection } from '@/components/home/trust-section'
import { SpotsRanking } from '@/components/home/spots-ranking'
import { HomeBlockSkeleton } from '@/components/home/block-skeleton'
import { Reveal } from '@/components/ui/reveal'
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
      <Reveal>
        <HighlightGrid />
      </Reveal>
      {/* redesign-homepage-overseas-market：流程区插在亮点之后（delta 需求 1 钉位），
          既有区块的 id 与相对次序不变；它零取数，故不套 Suspense，只走 Reveal 渐显。 */}
      <Reveal delay={40}>
        <HowItWorks />
      </Reveal>
      <Reveal delay={80}>
        <AiSceneCards />
      </Reveal>
      <Reveal delay={120}>
        <FeatureNav />
      </Reveal>
      {/* 社会证明放最末（转化位之后）。MUST NOT 套 <Reveal>：Reveal 恒产出一个 div，
          素材为空时会留下空容器，直接违反 delta Scenario「不留空容器或占位骨架」。 */}
      <TrustSection />
    </>
  )
}
