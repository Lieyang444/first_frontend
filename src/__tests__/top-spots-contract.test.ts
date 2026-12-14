// design D-3：消费侧 codegen（typed-api-client）落地前，用手写 zod + 读契约正则比对做镜像校验，
// 防止前端 DTO 与后端契约静默漂移。codegen 落地时本文件被取代（见 tasks 4.2）。
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TOP_SPOT_FIELDS, TOP_SPOT_REQUIRED } from '@/content/top-spots'

// vitest 的 jsdom 环境会替换 globalThis.URL，node:url / node:fs 的 file-URL 入口随之误判
// （实测 fileURLToPath(new URL(...)) 与 readdirSync(url) 均抛 "The URL must be of scheme file"），
// 故这里手工把 import.meta.url 还原成普通路径，后续只用字符串路径走 fs。
const HERE = dirname(decodeURIComponent(import.meta.url.replace(/^file:\/\//, '')))
const CONTRACT = resolve(HERE, '../../../contracts/home-ranking.openapi.yaml')
const yaml = readFileSync(CONTRACT, 'utf8')

// 取某个 schema 的正文块：从 `    <Name>:` 起，到下一个 4 空格缩进的 schema 名为止。
function schemaBlock(name: string): string {
  const lines = yaml.split('\n')
  const start = lines.findIndex((l) => l === `    ${name}:`)
  if (start < 0) throw new Error(`契约缺少 schema：${name}`)
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((l) => /^ {4}\S/.test(l))
  return rest.slice(0, end < 0 ? rest.length : end).join('\n')
}

// properties 键：定位 `properties:` 行，取其缩进 +2 处的 `key:` 行。
// 不能写死 12 空格：RankedFields 是顶层 schema（键在 8 空格），TopSpotItem 嵌在 allOf 里（键在 12 空格）。
function propertiesOf(block: string): string[] {
  const lines = block.split('\n')
  const at = lines.findIndex((l) => /^\s+properties:\s*$/.test(l))
  if (at < 0) return []
  const indent = /^\s*/.exec(lines[at])![0].length + 2
  const keys: string[] = []
  for (const line of lines.slice(at + 1)) {
    if (!line.trim()) continue
    const cur = /^\s*/.exec(line)![0].length
    if (cur < indent) break // 已离开 properties 块
    if (cur === indent && /^[a-z_][a-z_0-9]*:\s*$/.test(line.trim())) {
      keys.push(line.trim().replace(/:\s*$/, ''))
    }
  }
  return keys
}

// required 键：块内所有 `required: [a, b]`（allOf 会同时命中 RankedFields 与本 schema）。
function requiredOf(...blocks: string[]): string[] {
  return blocks.flatMap((b) =>
    [...b.matchAll(/required:\s*\[([^\]]*)\]/g)].flatMap((m) =>
      m[1].split(',').map((s) => s.trim()).filter(Boolean),
    ),
  )
}

// TopSpotItem = RankedFields(allOf) + 自身字段，故 properties/required 需并集。
const ranked = schemaBlock('RankedFields')
const own = schemaBlock('TopSpotItem')
const contractFields = [...propertiesOf(ranked), ...propertiesOf(own)]
const contractRequired = [...requiredOf(own), ...requiredOf(ranked)]
const sorted = (a: readonly string[]) => [...a].sort()

describe('TopSpot 前端 DTO 与后端契约镜像（D-3 过渡）', () => {
  it('契约自身可被解析出预期字段（解析器自检，防正则退化）', () => {
    expect(sorted(contractFields)).toEqual(
      sorted(['rank', 'source', 'spot_id', 'title', 'title_en', 'cover_url', 'views_7d']),
    )
    expect(sorted(contractRequired)).toEqual(sorted(['rank', 'source', 'spot_id', 'title', 'views_7d']))
  })

  it('TOP_SPOT_FIELDS 与契约 properties 逐项一致', () => {
    expect(sorted(TOP_SPOT_FIELDS)).toEqual(sorted(contractFields))
  })

  it('TOP_SPOT_REQUIRED 与契约 required 并集逐项一致（cover_url 与 title_en 非必填）', () => {
    expect(sorted(TOP_SPOT_REQUIRED)).toEqual(sorted(contractRequired))
    expect(TOP_SPOT_REQUIRED).not.toContain('cover_url')
    // title_en 被误设必填会让后端未交付该字段时存量条目整批判非法（卡片凭空减少），故单独钉住
    expect(TOP_SPOT_REQUIRED).not.toContain('title_en')
  })

  it('反向自检：改错一个字段名时比对必须失败（证明本测试非空断言）', () => {
    const tampered = TOP_SPOT_FIELDS.map((f) => (f === 'views_7d' ? 'views_7d_wrong' : f))
    expect(sorted(tampered)).not.toEqual(sorted(contractFields))
  })
})
