// homepage-ai-entry spec §2/§5：AiSceneCards 区块结构与可访问性（delta 需求 4）。
// 组件为 RSC → renderToStaticMarkup 直出 HTML 做结构断言（沿 hero 先例 D-7）；
// flag 隐藏用例在 flag-consistency.test.tsx（vi.mock 文件级作用域，不与本文件默认 flag=true 混装）。
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

const { AiSceneCards } = await import('@/components/home/ai-scene-cards')
const { AI_SCENES, sceneHref } = await import('@/content/ai-scenes')

const doc = new DOMParser().parseFromString(renderToStaticMarkup(<AiSceneCards />), 'text/html')

describe('AiSceneCards 区块结构（规格 §2）', () => {
  it('容器 id="ai-scenes"，区块标题为规格原文 h2', () => {
    expect(doc.getElementById('ai-scenes')).toBeTruthy()
    const h2 = doc.querySelector('#ai-scenes h2')
    expect(h2?.textContent).toBe('Ask the questions you actually have')
  })

  it('列表为 ul[aria-label="AI assistant quick prompts"] 且 6 个 li', () => {
    const ul = doc.querySelector('#ai-scenes ul')
    expect(ul?.getAttribute('aria-label')).toBe('AI assistant quick prompts')
    expect(ul?.querySelectorAll(':scope > li')).toHaveLength(6)
  })

  it('6 张卡为整卡单链接：href=sceneHref 且链接内无嵌套交互元素', () => {
    const links = doc.querySelectorAll('#ai-scenes ul > li a')
    expect(links).toHaveLength(6)
    links.forEach((a, i) => {
      expect(a.getAttribute('href')).toBe(sceneHref(AI_SCENES[i]))
      expect(a.querySelector('a, button')).toBeNull()
    })
  })
})

describe('场景卡可访问性（规格 §5）', () => {
  it('每链接可访问名 = 场景名 + 预置问题（sr-only 拼接进文本流）', () => {
    const links = doc.querySelectorAll('#ai-scenes ul > li a')
    links.forEach((a, i) => {
      const scene = AI_SCENES[i]
      const name = a.textContent!.replace(/\s+/g, ' ').trim()
      expect(name).toContain(scene.label)
      expect(name).toContain(scene.presetQuestion)
    })
  })

  it('图标 aria-hidden 且每卡恰一个（装饰性不进入可访问名）', () => {
    const icons = doc.querySelectorAll('#ai-scenes ul > li svg')
    expect(icons).toHaveLength(6)
    icons.forEach((svg) => expect(svg.getAttribute('aria-hidden')).toBe('true'))
  })

  it('区块自身不产出 h1（页面唯一 h1 由 Hero 保持）', () => {
    expect(doc.querySelector('h1')).toBeNull()
  })
})
