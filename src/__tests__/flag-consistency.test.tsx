// homepage-ai-entry spec §3 异常路径 4：FEATURES.AI_CHAT=false 时区块与 Hero 主 CTA 同步隐藏
// （delta 需求 3）。双组件在本文件内由同一 mock 模块驱动 —— "消费同一 flag"由测试结构本身保证。
// 构建产物层（双构建矩阵）已移交 add-frontend-e2e-toolchain（design D-2/D-3）。
// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

const { flagRef } = vi.hoisted(() => ({ flagRef: { value: true } }))

// getter 形态：即便工厂/exports 实例被缓存复用，组件读 FEATURES.AI_CHAT 时也实时取最新 flag。
vi.mock('@/lib/features', () => ({
  FEATURES: {
    get AI_CHAT() {
      return flagRef.value
    },
  },
}))

// mock 工厂按模块注册表缓存 → 每次翻转后 resetModules 再动态 import，令两侧组件读到同一新值。
async function renderPair() {
  vi.resetModules()
  const { AiSceneCards } = await import('@/components/home/ai-scene-cards')
  const { HeroActions } = await import('@/components/home/hero-actions')
  const { HERO_CONTENT } = await import('@/content/hero.config')
  return {
    section: renderToStaticMarkup(<AiSceneCards />),
    actions: renderToStaticMarkup(
      <HeroActions
        primaryCta={HERO_CONTENT.primaryCta}
        secondaryCta={HERO_CONTENT.secondaryCta}
      />,
    ),
  }
}

describe('FEATURES.AI_CHAT 一致性（区块与主 CTA 同开同关）', () => {
  beforeEach(() => {
    flagRef.value = true
  })

  it('flag=true：区块容器与主 CTA 同时在场', async () => {
    const { section, actions } = await renderPair()
    expect(section).toContain('id="ai-scenes"')
    expect(actions).toContain('Stuck in China? Ask now')
  })

  it('flag=false：区块整块不渲染（不留占位）且主 CTA 同步消失', async () => {
    flagRef.value = false
    const { section, actions } = await renderPair()
    expect(section).toBe('') // display none 级：节点根本不存在，而非隐藏样式
    expect(section).not.toContain('ai-scenes')
    expect(actions).not.toContain('Stuck in China? Ask now')
    expect(actions).not.toContain('/assistant')
  })

  it('flag=false 时次级页内锚点不受影响（gate 只作用于主 CTA）', async () => {
    flagRef.value = false
    const { actions } = await renderPair()
    expect(actions).toContain('#top-spots')
  })
})
