// 规格 §1/§4/§5 + design D-1/D-4/D-7：热门景点榜单 RSC 直出断言。
// 关键：不得套 <Suspense> —— renderToStaticMarkup 遇 Suspense 会无条件输出 fallback，
// 成功路径也会被 fallback 覆盖成"假通过"（design D-4）。这里只 await 区块本体。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => (
    <img src={String(props.src ?? 'stub-src')} alt={props.alt as string} />
  ),
}))

const { SpotsRanking } = await import('@/components/home/spots-ranking')
const { HOME_ANCHORS } = await import('@/lib/home-anchors')

const BLOCK_ID = HOME_ANCHORS.TOP_SPOTS

function item(rank: number, over: Record<string, unknown> = {}) {
  return {
    rank,
    source: 'auto',
    spot_id: String(9000 + rank),
    title: `景点${rank}`,
    cover_url: `https://cdn.example/${rank}.webp`,
    views_7d: 20000 - rank * 100,
    ...over,
  }
}

// 10 条，其中第 3、第 7 位为编辑位（source=editorial）。
function tenItems() {
  const list = Array.from({ length: 10 }, (_, i) => item(i + 1))
  list[2] = { ...list[2], source: 'editorial' }
  list[6] = { ...list[6], source: 'editorial' }
  return list
}

// 桩 BFF：榜单区块 fetch 本地 /api/home/top-spots。
function stubUpstream(payload: unknown, { ok = true, status = 200 } = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok, status, headers: new Headers(), json: async () => payload }),
  )
}

async function render() {
  return renderToStaticMarkup(await SpotsRanking())
}

function parse(html: string) {
  return new DOMParser().parseFromString(html, 'text/html')
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('填充态结构（规格 §1/§4）', () => {
  it('10 条数据 → 10 张卡，容器 id 与 Hero 锚点一致', async () => {
    stubUpstream(tenItems())
    const doc = parse(await render())
    const ol = doc.querySelector(`#${BLOCK_ID} ol`)
    expect(ol).toBeTruthy()
    expect(ol?.getAttribute('aria-label')).toBe('Top 10 spots this week')
    expect(ol?.querySelectorAll(':scope > li')).toHaveLength(10)
  })

  it('仅第 3、第 7 张卡带"推荐"，其余 8 张不带（徽章取 index+1，D-7）', async () => {
    stubUpstream(tenItems())
    const doc = parse(await render())
    const lis = [...doc.querySelectorAll(`#${BLOCK_ID} ol > li`)]
    const marked = lis
      .map((li, i) => (/Editor's pick/.test(li.textContent ?? '') ? i + 1 : 0))
      .filter(Boolean)
    expect(marked).toEqual([3, 7])
  })

  it('整卡单链接：每卡恰一个 <a> 且 href=/spots/{spot_id}，链接内无嵌套交互元素', async () => {
    stubUpstream(tenItems())
    const doc = parse(await render())
    const lis = [...doc.querySelectorAll(`#${BLOCK_ID} ol > li`)]
    lis.forEach((li, i) => {
      const links = li.querySelectorAll('a')
      expect(links).toHaveLength(1)
      expect(links[0].getAttribute('href')).toBe(`/spots/${9001 + i}`)
      expect(links[0].querySelector('a, button')).toBeNull()
    })
  })

  it('装饰性 svg 一律 aria-hidden，不污染可访问名', async () => {
    stubUpstream(tenItems())
    const doc = parse(await render())
    doc.querySelectorAll(`#${BLOCK_ID} svg`).forEach((svg) => {
      expect(svg.getAttribute('aria-hidden')).toBe('true')
    })
  })

  it('数字徽章配 sr-only"第 x 名"，阅读数用统一格式化', async () => {
    stubUpstream(tenItems())
    const html = await render()
    const doc = parse(html)
    const first = doc.querySelector(`#${BLOCK_ID} ol > li`)
    expect(first?.textContent).toContain('Rank 1')
    expect(first?.textContent).toContain('19.9K') // views_7d=19900 → 向下取整
  })
})

describe('空态（需求 7 / D-9）', () => {
  it('后端返回空数组 → 区块直出空 HTML 且不产出 id 容器（Hero 锚点可悬空，已接受）', async () => {
    stubUpstream([])
    const html = await render()
    expect(html).toBe('')
    expect(html).not.toContain(BLOCK_ID)
  })
})

describe('降级（D-1：区块内 try/catch 返回定高骨架，不引 client ErrorBoundary）', () => {
  it('上游 500 → 输出 280px 骨架容器且不含 <ol>，骨架也带 id 以免锚点悬空', async () => {
    const warn = vi.spyOn(console, 'error').mockImplementation(() => {})
    stubUpstream({ error: 'boom' }, { ok: false, status: 500 })
    const html = await render()
    const doc = parse(html)
    expect(doc.querySelector(`#${BLOCK_ID}`)).toBeTruthy()
    expect(html).toContain('280')
    expect(doc.querySelector('ol')).toBeNull()
    expect(html).not.toContain('景点1')
    warn.mockRestore()
  })

  it('降级与空态日志前缀可区分（[top-spots] fetch-failed vs [top-spots] empty）', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    stubUpstream(null, { ok: false, status: 502 })
    await render()
    expect(error.mock.calls.flat().join(' ')).toContain('[top-spots] fetch-failed')

    stubUpstream([])
    await render()
    expect(warn.mock.calls.flat().join(' ')).toContain('[top-spots] empty')
    error.mockRestore()
    warn.mockRestore()
  })
})

describe('规范化（脏数据防御）', () => {
  it('重复 spot_id + 非法项混合 → 只渲染合法子集且名次从 1 连续', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    stubUpstream([
      item(1),
      item(2),
      item(2, { title: '重复实体' }), // 重复 spot_id
      { rank: 3, source: 'auto', spot_id: '9003' }, // 缺 title/views_7d → 非法
      item(4, { title: null }), // 非法
    ])
    const doc = parse(await render())
    const lis = [...doc.querySelectorAll(`#${BLOCK_ID} ol > li`)]
    expect(lis).toHaveLength(2)
    expect(lis.map((li) => li.textContent?.match(/Rank (\d)/)?.[1])).toEqual(['1', '2'])
    expect(doc.body.textContent).not.toContain('重复实体')
    expect(warn.mock.calls.flat().join(' ')).toContain('[top-spots] dropped')
    warn.mockRestore()
  })
})

