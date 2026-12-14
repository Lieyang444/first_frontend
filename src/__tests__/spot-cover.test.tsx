// 规格 §4 封面三态里唯一此前**零覆盖**的一态：加载失败（onError）。
// null 态在 spot-card.test.tsx、ok 态的 sizes/alt 同源在 spot-card.test.tsx，
// 只有失败态要靠运行时事件触发，renderToStaticMarkup 出不来，故单独成文并用 RTL。
// 这一态最容易被改坏又最难在页面上看见：真图坏掉时如果占位尺寸不同，会先撑开再回弹（CLS），
// 而 10 张卡同时发生就是首页可见的跳动 —— 所以这里锁的是"同尺寸"，不是"有没有图"。
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'

// 只替掉 next/image 的渲染，保留它把 onError / data-* 透传到 <img> 的形态。
// 真实产物里 data-cover="ok" 是否落在 <img> 上由 styling.test.mjs 在 next build 产物上锁，
// 这里不重复验证（mock 出来的通过不代表 Next 真的透传）。
vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => (
    <img
      src={String(props.src ?? 'stub')}
      alt={props.alt as string}
      onError={props.onError as (() => void) | undefined}
      data-cover={props['data-cover'] as string | undefined}
    />
  ),
}))

const { SpotCover } = await import('@/components/home/spot-cover')
const { COVER_PLACEHOLDER_CLASS } = await import('@/content/top-spots')

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url)))) // frontend/

describe('封面失败态（规格 §4）', () => {
  it('onError 触发后不再保留 <img>，换成 data-cover="error" 占位', () => {
    const { container } = render(<SpotCover src="/media/spots/spot-9001.webp" alt="西湖" />)
    const img = container.querySelector('img')
    expect(img, '首帧应渲染 <img>').toBeTruthy()
    expect(img?.getAttribute('data-cover')).toBe('ok')

    fireEvent.error(img as Element)

    expect(container.querySelector('img'), '失败后不应再留着坏图').toBeNull()
    expect(container.querySelector('[data-cover="error"]')).toBeTruthy()
  })

  it('失败态占位与 null 态共用 COVER_PLACEHOLDER_CLASS，且含 aspect-[4/3]（同尺寸，不引发布局位移）', () => {
    const { container } = render(<SpotCover src="/media/spots/spot-9001.webp" alt="西湖" />)
    fireEvent.error(container.querySelector('img') as Element)
    const ph = container.querySelector('[data-cover="error"]')
    expect(ph?.className).toBe(COVER_PLACEHOLDER_CLASS)
    expect(ph?.className).toMatch('aspect-[4/3]')
    expect(ph?.className).toMatch('w-full')
  })

  // 失败态与"还没有图"要可辨：靠 globals.css 里那条 data-cover='error' 的静止细网格纹理。
  // 只锁"规则存在且挂在 error 上"，长什么样交给浏览器巡检 —— 单测里算不出背景图。
  it('globals.css 为 error 态定义了区别于 null 态的叠加纹理', () => {
    const css = readFileSync(join(root, 'src/app/globals.css'), 'utf8')
    expect(css).toMatch(/\.fx-cover-missing\s*\{/)
    expect(css).toMatch(/\.fx-cover-missing\[data-cover=['"]error['"]\]/)
    // 颜色只允许来自 --fx-cover-missing 令牌（design D-4：组件与规则不写颜色字面量）
    expect(css).toMatch(/--fx-cover-missing:\s*linear-gradient/)
  })
})
