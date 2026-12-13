// design D-5：首页锚点 id 单一真值在 lib/home-anchors.ts，Hero CTA 与区块/骨架容器都取同一常量，
// 避免手写字符串两侧漂移。并把"字面量只允许出现在该文件"变成可执行断言（否则常量只是约定）。
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => <img src={String(props.src ?? 'stub')} alt={props.alt as string} />,
}))

const { HOME_ANCHORS, homeAnchorHref } = await import('@/lib/home-anchors')
const { HERO_CONTENT } = await import('@/content/hero.config')
const { HeroSection } = await import('@/components/home/hero-section')
const { HomeBlockSkeleton } = await import('@/components/home/block-skeleton')

// 扫源用字符串路径：vitest 的 jsdom 环境替换了 globalThis.URL，
// node:fs 的 file-URL 入参会被误判为 "must be of scheme file"（实测），故不经 URL 对象。
function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === '__tests__' || name === 'node_modules') continue
    const p = resolve(dir, name)
    if (statSync(p).isDirectory()) walk(p, acc)
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(name)) acc.push(p)
  }
  return acc
}

describe('首页锚点常量（D-5）', () => {
  it('Hero 次级 CTA 的 anchorId 取 HOME_ANCHORS.TOP_SPOTS，且 href 带 # 前缀', () => {
    expect(HERO_CONTENT.secondaryCta?.anchorId).toBe(HOME_ANCHORS.TOP_SPOTS)
    expect(homeAnchorHref(HOME_ANCHORS.TOP_SPOTS)).toBe(`#${HOME_ANCHORS.TOP_SPOTS}`)
  })

  it('Hero 直出的次级 CTA href 指向该锚点（渲染层也走常量，不是手抄）', () => {
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(<HeroSection content={HERO_CONTENT} />),
      'text/html',
    )
    expect(doc.querySelector(`a[href="#${HOME_ANCHORS.TOP_SPOTS}"]`)).toBeTruthy()
  })

  it('骨架容器也带同一 id（降级时锚点不悬空）', () => {
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(<HomeBlockSkeleton blockId={HOME_ANCHORS.TOP_SPOTS} />),
      'text/html',
    )
    expect(doc.getElementById(HOME_ANCHORS.TOP_SPOTS)).toBeTruthy()
  })
})

// 只比较"代码里的字符串字面量"：先剥掉注释，再要求 top-spots 以引号形式出现。
// 否则注释里的变更名、以及 '[top-spots] empty' 这类日志前缀都会被误判为手抄锚点 id。
function codeOnly(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/(^|[^:/])\/\/.*$/gm, '$1') // 行尾注释；避开字符串里的 http://
}

const ANCHOR_LITERAL = /['"`]top-spots['"`]/

describe('字面量唯一真值（D-5 可执行化）', () => {
  it('src 下（除测试与常量文件本身）不得再出现 top-spots 字面量', () => {
    const srcDir = dirname(decodeURIComponent(import.meta.url.replace(/^file:\/\//, '')))
    const offenders = walk(resolve(srcDir, '..'))
      .filter((f) => !f.endsWith('lib/home-anchors.ts'))
      // app/api/** 例外：此处字面量是 API 路径段，由 Next 文件路由的目录名决定，
      // 且 handler 必须写出上游路径 —— 与"首页锚点 id 单一真值"不是同一件事。
      .filter((f) => !f.includes('/app/api/'))
      .filter((f) => ANCHOR_LITERAL.test(codeOnly(readFileSync(f, 'utf8'))))
      .map((f) => f.split('/src/')[1])
    expect(offenders).toEqual([])
  })
})
