// 首页 = Hero 首屏 + AI 场景卡 + 功能导航（homepage-hero / homepage-ai-entry /
// homepage-feature-nav 三静态单元，均 RSC 直出；区块顺序 D-5：Hero→AiSceneCards→FeatureNav）。
// 原 demo 三态页迁至 /demo（design D-5，demo-api MODIFIED delta），借 route group (home) 为
// 后续榜单等区块留共用布局位。
import { HeroSection } from '@/components/home/hero-section'
import { AiSceneCards } from '@/components/home/ai-scene-cards'
import { FeatureNav } from '@/components/home/feature-nav'
import { HERO_CONTENT } from '@/content/hero.config'

export default function HomePage() {
  return (
    <>
      <HeroSection content={HERO_CONTENT} />
      <AiSceneCards />
      <FeatureNav />
    </>
  )
}
