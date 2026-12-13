// add-homepage-top-spots design D-8：images.remotePatterns 的派生逻辑单独成文件，
// 这样 next.config.mjs 保持声明式、而解析规则能在无 Next 运行时下被单测覆盖。
// 未配置 → 空数组：宁可不加载任何远程封面，也不放开任意域名（不给 `*` 通配兜底）。

/**
 * @param {string | undefined} hosts NEXT_IMAGE_HOSTS，逗号分隔的裸主机名（不含协议/路径/端口）
 * @returns {{protocol: 'https', hostname: string, pathname: string}[]}
 */
export function remotePatternsFrom(hosts) {
  if (!hosts) return []
  const out = []
  const seen = new Set()
  for (const raw of String(hosts).split(',')) {
    const hostname = raw.trim().toLowerCase()
    if (!hostname) continue // 容忍尾逗号/空项
    // 只接受裸主机名：含 :（协议或端口）或 /（路径）说明配置写错，直接失败而不是静默丢弃。
    if (!/^[a-z0-9.-]+$/.test(hostname)) {
      throw new Error(`NEXT_IMAGE_HOSTS 含非法主机名 "${raw}"（只允许裸域名，不带协议/路径/端口）`)
    }
    if (seen.has(hostname)) continue
    seen.add(hostname)
    out.push({ protocol: 'https', hostname, pathname: '/**' })
  }
  return out
}
