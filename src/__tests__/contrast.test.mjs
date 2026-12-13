// redesign-homepage-overseas-market design D-5：顶栏改浅底深字后，"白色文本压在深底上"这条
// 旧的 AA 推理失效，必须重算——而且占位页（除首页外仍全 404，背景是白的）也要复测。
// 肉眼判不了这件事，所以判据落在令牌上：直接从 globals.css 解析 oklch 值，换算 sRGB 相对亮度，
// 再按 WCAG 2.1 算对比度。改颜色 = 改令牌 = 本文件重算，组件层写不出旁路。
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'

const srcRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const css = readFileSync(join(srcRoot, 'app/globals.css'), 'utf8')

const OKLCH = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/

/** 取 globals.css 里某个令牌的 oklch 值；缺令牌直接抛错（令牌即契约，不能被静默删掉）。 */
function token(name) {
  const decl = new RegExp(`--${name}:\\s*oklch\\([^)]*\\)`).exec(css)
  if (!decl) throw new Error(`globals.css 缺少 oklch 令牌 --${name}`)
  const m = OKLCH.exec(decl[0])
  if (!m) throw new Error(`令牌 --${name} 不是 oklch() 形态，本测试算不了`)
  return { L: +m[1], C: +m[2], H: +m[3], alpha: m[4] === undefined ? 1 : +m[4] }
}

/** oklch → 线性 sRGB（不做 gamma 编码：相对亮度公式要的就是线性值）。越界按裁剪处理。 */
function toLinearRgb({ L, C, H }) {
  const h = (H * Math.PI) / 180
  const a = C * Math.cos(h)
  const b = C * Math.sin(h)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.291485548 * b
  const l = l_ ** 3
  const m = m_ ** 3
  const s = s_ ** 3
  const clamp = (v) => Math.min(1, Math.max(0, v))
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

const WHITE = toLinearRgb({ L: 1, C: 0, H: 0 })
// 一个刻意偏暗的参考底：Hero 背景图将来会换成真实素材（design 风险项，可能整体偏暗），
// 文本对比度不能依赖美术，所以遮罩合成后仍要达 AA。
const DARK_PHOTO = toLinearRgb({ L: 0.3, C: 0.05, H: 260 })

/** 把带 alpha 的令牌摊平到底色上——顶栏静止态 / Hero 遮罩都是半透明，不能直接当实色算。 */
function over(name, base = WHITE) {
  const t = token(name)
  const f = toLinearRgb(t)
  const b = typeof base === 'string' ? toLinearRgb(token(base)) : base
  return f.map((c, i) => t.alpha * c + (1 - t.alpha) * b[i])
}

const luminance = (rgb) => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]

function contrast(fgRgb, bgRgb) {
  const [hi, lo] = [luminance(fgRgb), luminance(bgRgb)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const AA_TEXT = 4.5

describe('顶栏/Hero 浅底深字的 WCAG AA（design D-5：重算而非肉眼）', () => {
  it('顶栏文本对静止态/滚动态表面达 AA，且压在白底占位页与浅色 Hero 上都不失效', () => {
    for (const surface of ['fx-surface-header', 'fx-surface-header-raised']) {
      for (const page of ['background', 'fx-surface-hero']) {
        const bg = over(surface, over(page))
        for (const ink of ['fx-ink', 'fx-ink-muted']) {
          const r = contrast(toLinearRgb(token(ink)), bg)
          expect(r, `${ink} on ${surface} over ${page}`).toBeGreaterThanOrEqual(AA_TEXT)
        }
      }
    }
  })

  it('顶栏/Hero/正文书写色对各自表面达 AA（含纯白占位页）', () => {
    const pairs = [
      ['fx-ink', 'fx-surface-header'],
      ['fx-ink-muted', 'fx-surface-header'],
      ['fx-ink', 'fx-surface-hero'],
      ['fx-ink-muted', 'fx-surface-hero'],
      ['fx-ink-muted', 'fx-surface-hero-alt'],
      ['fx-ink', 'background'],
      ['fx-ink-muted', 'background'],
      ['fx-ink-brand', 'fx-surface-hero'],
      ['fx-ink-brand', 'background'],
    ]
    for (const [ink, surface] of pairs) {
      expect(contrast(toLinearRgb(token(ink)), over(surface)), `${ink} on ${surface}`).toBeGreaterThanOrEqual(AA_TEXT)
    }
  })

  it('CTA 与序号胶囊的渐变三段端点都能承 --fx-on-brand 文字', () => {
    const onBrand = over('fx-on-brand')
    for (const stop of [
      'color-brand-ink-c',
      'color-brand-ink-a',
      'color-brand-ink-b',
      'color-brand-ink-glow',
    ]) {
      expect(contrast(onBrand, toLinearRgb(token(stop))), `on-brand on --${stop}`).toBeGreaterThanOrEqual(AA_TEXT)
    }
  })

  it('Hero 文本在浅色遮罩压住偏暗实拍图后仍达 AA（对比度不依赖美术）', () => {
    const scrimmed = over('fx-hero-scrim', DARK_PHOTO)
    expect(contrast(toLinearRgb(token('fx-ink')), scrimmed)).toBeGreaterThanOrEqual(AA_TEXT)
    expect(contrast(toLinearRgb(token('fx-ink-muted')), scrimmed)).toBeGreaterThanOrEqual(AA_TEXT)
  })

  it('装饰级品牌色不得当浅底正文色用（钉住两级令牌边界，防止误用回退）', () => {
    for (const deco of ['color-brand-a', 'color-brand-c']) {
      const r = contrast(toLinearRgb(token(deco)), WHITE)
      expect(r, `--${deco} 是装饰级，对浅底应低于 AA`).toBeLessThan(AA_TEXT)
    }
  })

  it('顶栏与 Hero 组件层不出现颜色字面量（D-4 纪律：只从令牌/语义类取色）', () => {
    const files = [
      'components/site/site-header.tsx',
      'components/home/hero-section.tsx',
      'components/home/hero-background.tsx',
      'components/home/hero-actions.tsx',
    ]
    const literal = /(slate-\d|white\/|text-white|bg-white|border-white|from-[a-z]+-\d|to-[a-z]+-\d|#[0-9a-fA-F]{3,8})/
    for (const file of files) {
      const code = readFileSync(join(srcRoot, file), 'utf8')
      const offenders = code.split('\n').filter((line) => literal.test(line))
      expect(offenders, `${file} 含颜色字面量：\n${offenders.join('\n')}`).toEqual([])
    }
  })

  it('页脚按裁决保持深底、本单元不动（钉住范围边界，防止顺手改出第二套表面）', () => {
    const footer = readFileSync(join(srcRoot, 'components/site/site-footer.tsx'), 'utf8')
    expect(footer).toContain('bg-slate-950')
  })
})
