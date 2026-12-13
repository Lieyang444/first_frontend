// 首页首屏 = Hero 静态直出（homepage-hero spec）。原 demo 三态页迁至 /demo（design D-5，
// demo-api MODIFIED delta 同步改挂载路径），借 route group (home) 为后续榜单等区块留共用布局位。
import { HeroSection } from '@/components/home/hero-section'
import { HERO_CONTENT } from '@/content/hero.config'

export default function HomePage() {
  return <HeroSection content={HERO_CONTENT} />
}
