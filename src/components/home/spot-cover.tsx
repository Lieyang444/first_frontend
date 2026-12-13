'use client'

// add-homepage-top-spots 规格 §4：封面三态的"加载失败"分支。
// 只有失败需要状态，故本件是唯一必须上客户端的封面件；null 态由 spot-card 直接渲染，
// 失败态换成**同尺寸**渐变（规格 §4：占位不得因尺寸不同引发布局位移）。
import { useState } from 'react'
import Image from 'next/image'
import { COVER_SIZES } from '@/content/top-spots'

const PLACEHOLDER_CLASS = 'aspect-[4/3] w-full bg-gradient-to-br from-sky-200 to-indigo-300'

interface SpotCoverProps {
  src: string
  alt: string
}

export function SpotCover({ src, alt }: SpotCoverProps) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div data-cover="placeholder" className={PLACEHOLDER_CLASS} />
  return (
    <Image
      src={src}
      alt={alt}
      width={640}
      height={480}
      sizes={COVER_SIZES}
      className="aspect-[4/3] w-full object-cover"
      onError={() => setFailed(true)}
    />
  )
}
