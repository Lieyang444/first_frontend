// 规格 §1/§2 异常路径：品牌渐变先绘制为底层，next/image 叠加其上——图片失败/缺失时
// 渐变可见（未解码的 img 透明，天然透出底层）、绝对定位不占文档流，布局零偏移（CLS=0）。
import Image from 'next/image'
import { cn } from '@/lib/utils'
import type { HeroContent } from '@/content/hero.config'

type HeroBackgroundProps = Pick<HeroContent, 'background' | 'fallbackGradient'>

export function HeroBackground({ background, fallbackGradient }: HeroBackgroundProps) {
  // mobileSrc 为规格保留槽：next/image@16.5 已无 media prop，美术方向（art direction）需
  // 原生 <picture>（失去优化链）或等上游恢复，本实现即规格所述"缺省时 desktopSrc + sizes 裁切"路径。
  return (
    <div className={cn('absolute inset-0 -z-10 overflow-hidden bg-linear-to-br', fallbackGradient)}>
      <Image
        src={background.desktopSrc}
        alt={background.alt}
        fill
        // v16 起 priority 已 @deprecated（node_modules/next/dist/shared/lib/get-img-props.d.ts:25），
        // preload 是官方替代、同样产出 <link rel="preload" as="image"> 并把 loading 置 eager。
        // 继续写 priority 不会立刻坏，但它是一条会随大版本失效的死路，且 tsc 侧标灰无人处理。
        preload
        // next@16.5 起 preload/priority 都不再自动带 fetchpriority，需显式传（规格 §4 要求 img 携带该标记；
        // styling.test.mjs 在真产物 HTML 上锁 fetchpriority="high"）。
        fetchPriority="high"
        sizes="(min-width: 1366px) 1366px, 100vw" // mobile-first 档位 375/768/1366
        className="object-cover"
      />
      {/* 浅色遮罩（D-5）：Hero 文本压在这张图上，对比度不能取决于将来换上的真实素材（可能偏暗）。
          刻意用统一不透明度——contrast.test.mjs 按"遮罩 alpha 合成最暗参考底"实算 AA，
          改成方向性渐变就得同步改那条判据的合成方式。 */}
      <div aria-hidden="true" className="absolute inset-0 bg-hero-scrim" />
    </div>
  )
}
