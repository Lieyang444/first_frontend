// @vitest-environment node
// frontend-styling-stack spec：统一样式管线（Tailwind v4 CSS-first 三要素 + 构建产物含 utility CSS）。
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// Next 16（Turbopack）CSS 产物在 .next/static/chunks/*.css（webpack 时代是 .next/static/css/），故递归收集。
const findCss = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? findCss(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
  )

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url)))) // frontend/

describe('Tailwind v4 样式管线（CSS-first 三要素）', () => {
  it('postcss.config.mjs 存在且注册 @tailwindcss/postcss', () => {
    const file = join(root, 'postcss.config.mjs')
    expect(existsSync(file), '缺少 frontend/postcss.config.mjs').toBe(true)
    expect(readFileSync(file, 'utf8')).toMatch(/@tailwindcss\/postcss/)
  })

  it('globals.css 存在且以 @import "tailwindcss" 引入', () => {
    const file = join(root, 'src/app/globals.css')
    expect(existsSync(file), '缺少 frontend/src/app/globals.css').toBe(true)
    expect(readFileSync(file, 'utf8')).toMatch(/@import\s+["']tailwindcss["']/)
  })

  it('根布局引入 globals.css', () => {
    const layout = readFileSync(join(root, 'src/app/layout.jsx'), 'utf8')
    expect(layout).toMatch(/import\s+['"]\.\/globals\.css['"]/)
  })
})

describe('构建冒烟：产物含 Tailwind 编译 CSS', () => {
  it('npm run build 后 .next 静态 CSS 含 preflight/utility 标记', () => {
    execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'pipe', timeout: 220_000 })
    const staticDir = join(root, '.next/static')
    expect(existsSync(staticDir), '.next/static 不存在').toBe(true)
    const contents = findCss(staticDir)
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n')
    expect(contents).toContain('--tw-')
  }, 240_000)
})
