// design D-8：next.config 的 images.remotePatterns 由 NEXT_IMAGE_HOSTS 派生，
// 未配置时必须为空数组（宁可不加载远程图，也不放开任意域名 —— 无通配 fallback）。
// 解析逻辑抽到 frontend/next-image-hosts.mjs 以便在无 Next 运行时下直接单测。
import { afterEach, describe, expect, it } from 'vitest'
import { remotePatternsFrom } from '../../next-image-hosts.mjs'

afterEach(() => {
  delete process.env.NEXT_IMAGE_HOSTS
})

describe('remotePatternsFrom（D-8）', () => {
  it('未设置 NEXT_IMAGE_HOSTS → 空数组（不产生任何远程白名单）', () => {
    expect(remotePatternsFrom(undefined)).toEqual([])
    expect(remotePatternsFrom('')).toEqual([])
  })

  it('逗号分隔两主机 → 两条 https pattern，protocol/hostname 正确', () => {
    expect(remotePatternsFrom('a.example,b.example')).toEqual([
      { protocol: 'https', hostname: 'a.example', pathname: '/**' },
      { protocol: 'https', hostname: 'b.example', pathname: '/**' },
    ])
  })

  it('容忍空格与空项、大小写归一，去重（避免尾逗号产出脏条目）', () => {
    expect(remotePatternsFrom(' A.Example , ,a.example, ')).toEqual([
      { protocol: 'https', hostname: 'a.example', pathname: '/**' },
    ])
  })

  it('拒绝含协议/路径/端口的非法主机（防把 https://x/y 当成 hostname）', () => {
    expect(() => remotePatternsFrom('https://a.example/y')).toThrow()
    expect(() => remotePatternsFrom('a.example:8080')).toThrow()
  })
})
