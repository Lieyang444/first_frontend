// 首页榜单封面素材生成器（add-homepage-top-spots 规格 §4 的第一层落地）。
//
// 这批图是什么：程序生成的**抽象示意图**，不是任何景点的实景照片。构图是"远山 + 主体剪影 + 水面"
// 的分层几何，主体只保留可辨认的形（塔/拱桥/梯田/屋脊），目的是给封面位一个稳定、可复现、
// 与首页品牌冷调同域的视觉，而不是冒充真实风景。将来接入 Pexels/Unsplash 或自有图库时，
// 用同名文件覆盖本目录即可（drop-in），前端不需要任何改动 —— cover_url 只是数据库里的一个字符串。
//
// 为什么不用真图：仓库没有图库凭据，也不应在 seed 里写死无法核验的外部 URL。
// 此前 scripts/seed_homepage.sql 写的是 images.example.com（一个不存在的域），
// 结果是首页 8 张封面全部走 onError 降级 —— 本脚本正是为了让那条路径不再是常态。
//
// 生成链路：SVG 构图 → sharp 光栅化 webp。
//   - sharp 不是本项目的直接依赖，它随 next 一起装进来（package-lock 里的 @img/sharp-*）。
//     这里刻意不把它加进 package.json：产物 .webp 已入库，正常构建/测试不需要本脚本，
//     只有重新生成素材时才需要；缺库时下面的报错会告诉你怎么补。
//   - AVIF 可选（--avif）：走 ffmpeg libsvtav1。默认不产出，因为 next/image 会按需把 webp
//     再转 AVIF，本地预置一份 avif 的收益只在大图、省不了多少字节，却把仓库体积翻倍。
//
// 用法：cd frontend && node scripts/generate-spot-covers.mjs [--avif]
// 幂等：无随机源依赖外部状态（PRNG 用固定种子），同一份脚本重跑得到逐字节相同的 SVG。
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const ROOT = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(ROOT, '..', 'public', 'media', 'spots')
const W = 1280
const H = 960 // 4:3，与 COVER_PLACEHOLDER_CLASS 的 aspect-[4/3] 一致，避免替换时产生布局位移

/** oklch → #rrggbb。
 *  颜色口径与 globals.css 的 --color-brand-* 同域（design D-4「颜色只从品牌令牌取」）：
 *  色相只允许 195(青) / 250(蓝) / 296(紫) 三个锚点，L 收在 0.45–0.82。
 *  在 SVG 里直接写 oklch() 不可靠（光栅化器对 CSS Color 4 的支持取决于 librsvg 版本），
 *  故在此显式换算成 sRGB 十六进制，换算结果可核验。 */
function oklch(L, C, hDeg) {
  const h = (hDeg * Math.PI) / 180
  const a = C * Math.cos(h)
  const b = C * Math.sin(h)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.291485548 * b
  const [l, m, s] = [l_ ** 3, m_ ** 3, s_ ** 3]
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  const enc = (c) => {
    const v = Math.min(1, Math.max(0, c))
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055
  }
  return (
    '#' +
    lin
      .map((c) => Math.round(enc(c) * 255).toString(16).padStart(2, '0'))
      .join('')
  )
}

/** 固定种子 PRNG：山脊的抖动需要随机感，但不能每次重跑都换一张图，
 *  否则素材 diff 会淹没真实改动。每个 spot 用自己的 seed。 */
function prng(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 折线山脊：从 (0, baseY) 走到 (W, baseY)，中间按 step 抖动 amp 像素，底部封口成多边形。 */
function ridge(rand, baseY, amp, step) {
  const pts = [`0,${baseY}`]
  for (let x = step; x < W; x += step) {
    pts.push(`${x},${Math.round(baseY - rand() * amp)}`)
  }
  pts.push(`${W},${baseY}`)
  return `M${pts.join('L')}L${W},${H}L0,${H}Z`
}

/** 地平线：水面从这里往下铺，主体基线压在它下面一点，像站在近岸。 */
const HORIZON = 620

/** 与 scripts/seed_homepage.sql 的 spot 表逐项对应。
 *  9008 九溪烟树 / 9010 云栖竹径 在 seed 里 cover_url 就是 NULL，**故意不生成**：
 *  它们要长期保留"无封面"这条分支的可见样本，否则占位/降级路径会在真实数据里永远走不到。
 *  hue 只取 195/250/296 三个品牌锚点，同 hue 的相邻卡靠 C 与主体形区分。 */
const SPOTS = [
  { id: '9001', kind: 'lake', hue: 195, C: 0.085, x: 0.66 },
  { id: '9002', kind: 'temple', hue: 296, C: 0.075, x: 0.5 },
  { id: '9003', kind: 'arch', hue: 250, C: 0.09, x: 0.5 },
  { id: '9004', kind: 'pagoda', hue: 296, C: 0.09, x: 0.5 },
  { id: '9005', kind: 'wetland', hue: 195, C: 0.07, x: 0.5 },
  { id: '9006', kind: 'street', hue: 250, C: 0.07, x: 0.5 },
  { id: '9007', kind: 'wall', hue: 296, C: 0.06, x: 0.5 },
  { id: '9009', kind: 'terrace', hue: 195, C: 0.095, x: 0.5 },
]

/** 分层构图：天空渐变 → 日/月光晕 → 两道远山 → 水面 + 反光带 → 前景主体。
 *  L 自上而下递减（0.84 天空 → 0.45 主体剪影），保证主体在缩到 202px 时仍是画面最重的一块。 */
function compose(spot) {
  const rand = prng(Number(spot.id))
  const { hue: h, C } = spot
  const sky0 = oklch(0.84, C * 0.5, h)
  const sky1 = oklch(0.66, C, h)
  const far = oklch(0.62, C * 0.85, h)
  const mid = oklch(0.54, C, h)
  const fore = oklch(0.45, C * 1.05, h)
  const water = oklch(0.57, C * 0.95, h)
  const glow = oklch(0.9, C * 0.3, h)
  const sunX = Math.round(W * (0.2 + rand() * 0.6))
  const bands = Array.from({ length: 6 }, (_, i) => {
    const y = HORIZON + 40 + i * 52
    return `<rect x="0" y="${y}" width="${W}" height="${10 + i * 3}" fill="${glow}" opacity="${(0.2 - i * 0.02).toFixed(2)}"/>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${sky0}"/><stop offset="1" stop-color="${sky1}"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="${sunX}" cy="238" r="118" fill="${glow}" opacity=".5"/>
  <path d="${ridge(rand, HORIZON, 190, 132)}" fill="${far}" opacity=".7"/>
  <path d="${ridge(rand, HORIZON, 116, 88)}" fill="${mid}" opacity=".85"/>
  <rect x="0" y="${HORIZON}" width="${W}" height="${H - HORIZON}" fill="${water}"/>
  ${bands}
  ${SUBJECTS[spot.kind](Math.round(W * spot.x), HORIZON + 46, fore)}
</svg>`
}

/** 主体剪影：只画"形"，不画细节，也不加任何文字（图上一旦压字，alt 就得跟着改）。
 *  每个 kind 返回一段 SVG，主体统一取最前景色 c，靠轮廓而非纹理辨认。 */
const SUBJECTS = {
  // 湖上长堤 + 小亭：西湖。堤是一条压在水面的细带，亭是"远看的一个点"。
  lake: (x, y, c) => `
    <path d="M0 ${y + 26} Q ${W / 2} ${y - 6} ${W} ${y + 34} L${W} ${y + 58} Q ${W / 2} ${y + 26} 0 ${y + 50}Z" fill="${c}"/>
    <path d="M${x - 46} ${y - 4} h92 l-14 -30 h-64Z" fill="${c}"/>
    <path d="M${x - 60} ${y - 34} l60 -34 l60 34 l-18 -6 l-84 0Z" fill="${c}"/>
    <rect x="${x - 34}" y="${y - 4}" width="8" height="30" fill="${c}"/>
    <rect x="${x + 26}" y="${y - 4}" width="8" height="30" fill="${c}"/>`,
  // 拱桥：断桥。单孔半圆拱 + 栏杆。
  arch: (x, y, c) => `
    <path d="M${x - 230} ${y} Q${x} ${y - 190} ${x + 230} ${y} L${x + 230} ${y + 30} Q${x} ${y - 150} ${x - 230} ${y + 30}Z" fill="${c}"/>
    <rect x="${x - 230}" y="${y + 26}" width="460" height="18" fill="${c}"/>
    ${[-186, -124, -62, 0, 62, 124, 186].map((d) => `<rect x="${x + d - 5}" y="${y - 44}" width="10" height="46" fill="${c}"/>`).join('')}
    <rect x="${x - 200}" y="${y - 52}" width="400" height="10" fill="${c}"/>`,
  // 多层塔：雷峰塔。层宽自下而上收窄，顶部一个塔刹。
  pagoda: (x, y, c) => {
    let out = ''
    let base = y
    for (let i = 0; i < 5; i += 1) {
      const w = 200 - i * 26
      out += `<rect x="${x - w * 0.42}" y="${base - 52}" width="${w * 0.84}" height="52" fill="${c}"/>`
      out += `<path d="M${x - w} ${base - 52} l${w * 0.38} -34 h${w * 1.24} l${w * 0.38} 34Z" fill="${c}"/>`
      base -= 86
    }
    out += `<rect x="${x - 6}" y="${base - 76}" width="12" height="80" fill="${c}"/>`
    out += `<circle cx="${x}" cy="${base - 84}" r="16" fill="${c}"/>`
    return out
  },
  // 重檐殿宇：灵隐寺。两重大屋顶 + 一排柱。
  temple: (x, y, c) => `
    <rect x="${x - 190}" y="${y - 120}" width="380" height="120" fill="${c}"/>
    <path d="M${x - 250} ${y - 120} q250 -104 500 0 l-46 -34 q-204 -66 -408 0Z" fill="${c}"/>
    <rect x="${x - 120}" y="${y - 232}" width="240" height="76" fill="${c}"/>
    <path d="M${x - 176} ${y - 232} q176 -86 352 0 l-40 -30 q-136 -54 -272 0Z" fill="${c}"/>
    <rect x="${x - 10}" y="${y - 320}" width="20" height="52" fill="${c}"/>
    ${[-160, -80, 0, 80, 160].map((d) => `<rect x="${x + d - 8}" y="${y - 116}" width="16" height="116" fill="${c}" opacity=".55"/>`).join('')}`,
  // 街屋连绵：河坊街。一排高低错落的坡屋顶。
  street: (x, y, c) => {
    let out = ''
    let cx = 120
    for (let i = 0; i < 6; i += 1) {
      const w = 150 + (i % 3) * 24
      const h = 120 + ((i * 37) % 3) * 34
      const top = y - h
      out += `<rect x="${cx}" y="${top}" width="${w}" height="${h}" fill="${c}"/>`
      out += `<path d="M${cx - 20} ${top} l${w / 2 + 20} -46 l${w / 2 + 20} 46Z" fill="${c}"/>`
      cx += w + 26
    }
    return out
  },
  // 城垣双楼：宋城。长墙 + 雉堞 + 两端城楼。
  wall: (x, y, c) => {
    const merlons = Array.from({ length: 15 }, (_, i) => `<rect x="${140 + i * 68}" y="${y - 168}" width="34" height="34" fill="${c}"/>`).join('')
    const tower = (tx) => `<rect x="${tx - 70}" y="${y - 250}" width="140" height="250" fill="${c}"/><path d="M${tx - 96} ${y - 250} l96 -52 l96 52Z" fill="${c}"/>`
    return `<rect x="110" y="${y - 134}" width="${W - 220}" height="134" fill="${c}"/>${merlons}${tower(230)}${tower(W - 230)}`
  },
  // 茶山梯田：龙井村。一座馒头形山丘，丘面上横切出一层层等高线。
  // 弧带必须 clip 进山丘轮廓——不裁切的话它会横贯整幅画面，缩到 202px 时和水面反光带
  // 混成一片横条纹，读起来像渲染故障而不是梯田（目检 8 格拼图时发现的正是这个）。
  terrace: (x, y, c) => {
    const mound = `M0 ${y + 70} Q ${W / 2} ${y - 330} ${W} ${y + 70} L${W} ${y + 130} L0 ${y + 130}Z`
    const lines = Array.from({ length: 8 }, (_, i) => {
      const yy = y + 60 - i * 46
      return `<path d="M0 ${yy} Q ${W / 2} ${yy - 74} ${W} ${yy} L${W} ${yy + 22} Q ${W / 2} ${yy - 52} 0 ${yy + 22}Z" fill="${c}"/>`
    }).join('')
    return `<defs><clipPath id="terrace-mound"><path d="${mound}"/></clipPath></defs>
    <path d="${mound}" fill="${c}" opacity=".45"/>
    <g clip-path="url(#terrace-mound)" opacity=".95">${lines}</g>`
  },
  // 芦苇浅水：西溪湿地。几丛细茎加一条弯曲水道。
  wetland: (x, y, c) => {
    const reeds = Array.from({ length: 22 }, (_, i) => {
      const rx = 90 + i * 52
      const h = 150 + ((i * 53) % 5) * 40
      const lean = ((i % 5) - 2) * 12
      return `<path d="M${rx} ${y + 30} Q${rx + lean / 2} ${y - h / 2} ${rx + lean} ${y - h}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`
    }).join('')
    return `<path d="M0 ${y + 40} Q ${W * 0.3} ${y - 10} ${W * 0.62} ${y + 46} T ${W} ${y + 20} L${W} ${y + 90} L0 ${y + 90}Z" fill="${c}"/>${reeds}`
  },
}

const wantAvif = process.argv.includes('--avif')

let sharp
try {
  sharp = (await import('sharp')).default
} catch {
  console.error('缺少 sharp。它随 next 一起装进 node_modules；若缺失先跑 npm install，\n仍缺则 npm i -D sharp（只有重新生成素材才需要，构建与测试都不依赖它）。')
  process.exit(1)
}

mkdirSync(OUT_DIR, { recursive: true })
let total = 0
for (const spot of SPOTS) {
  const webp = join(OUT_DIR, `spot-${spot.id}.webp`)
  const info = await sharp(Buffer.from(compose(spot)), { density: 150 })
    .resize(W, H, { fit: 'cover' })
    .webp({ quality: 80, effort: 6 })
    .toFile(webp)
  total += info.size
  console.log(`spot-${spot.id}.webp  ${(info.size / 1024).toFixed(1)}KB`)
  if (info.size > 60 * 1024) console.warn('  ! 超出 60KB 预算：先降 quality，再考虑简化主体')
  if (wantAvif) {
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', webp,
      '-c:v', 'libsvtav1', '-preset', '8', '-crf', '34', '-pix_fmt', 'yuv420p',
      join(OUT_DIR, `spot-${spot.id}.avif`)])
    console.log(`spot-${spot.id}.avif  已生成`)
  }
}
console.log(`\n共 ${SPOTS.length} 张，合计 ${(total / 1024).toFixed(1)}KB → ${OUT_DIR}`)
