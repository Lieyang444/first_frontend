// 首页改版单元：顶部导航 + 页脚链接的单一来源。沿用 content/feature-nav.ts 的先例——
// 全部构建期常量、zod 于模块加载 parse（非法配置在构建/CI 即失败，无降级渲染路径），
// 且 href 一律由 navHref() 派生：本文件不写任何裸 href 字符串，锚点也不手抄（走 HOME_ANCHORS）。
import { z } from 'zod'
import { ROUTES, type Route } from '@/lib/routes'
import { FEATURES } from '@/lib/features'
import { HOME_ANCHORS, homeAnchorHref, type HomeAnchor } from '@/lib/home-anchors'

export const BRAND = {
  /** 品牌名（页脚版权行与 logo 同源） */
  name: 'TripCopilot',
  /** ≤24 字符，导航 logo 下方/页脚标语（design D-1b 定稿） */
  tagline: 'AI copilot for China',
} as const

/**
 * 导航落点三类，href 全部派生：
 * - anchor：首页页内锚点（值收紧到 HOME_ANCHORS，杜绝手抄 id）
 * - route：站内路由（收紧到 Route 联合，同 lib/routes 纪律；未交付页 404 属预期中间态）
 * - page：已交付的站内静态页（/ 与 /demo 不在 ROUTES 联合里——它们不是功能入口而是页面本体）
 */
export type NavTarget =
  | { kind: 'anchor'; anchor: HomeAnchor }
  | { kind: 'route'; route: Route }
  | { kind: 'page'; page: '/' | '/demo' }

export interface NavItem {
  /** 稳定 key（不用锚点 id 命名，避免与 HOME_ANCHORS 字面量单源纪律打架） */
  id: 'highlights' | 'spots' | 'scenes' | 'how' | 'community'
  /** ≤16 字符，导航项文案（D-1c：按英文重算，中文时代的 8 字上限会拦下 "Highlights"） */
  label: string
  target: NavTarget
  /** 可见性开关，与区块消费同一 FEATURES（ALWAYS 恒真） */
  flag: keyof typeof FEATURES | 'ALWAYS'
}

/** 页脚链接复用同一 NavTarget 判别式；外链只允许 https 且独立成组（见 FOOTER_SOCIAL） */
export interface FooterLink {
  label: string
  target: NavTarget
  /** 与导航项同一开关语义：AI 相关链接随 FEATURES.AI_CHAT 一起消失 */
  flag?: keyof typeof FEATURES | 'ALWAYS'
}

export interface FooterGroup {
  id: 'product' | 'explore' | 'developers' | 'legal'
  title: string
  links: FooterLink[]
}

/**
 * 社链图标键（不是组件引用）：品牌图形不在 lucide 图标集内（lucide-react 1.x 已移除全部品牌图标），
 * 因此内容层只声明语义键，真实 SVG 由渲染层（site-footer 的 SOCIAL_ICONS）持有。
 */
export type SocialIconKey = 'github'

export interface FooterSocial {
  id: 'github'
  label: string
  href: `https://${string}`
  icon: SocialIconKey
}

const ANCHOR_VALUES = Object.values(HOME_ANCHORS) as [HomeAnchor, ...HomeAnchor[]]
const ROUTE_VALUES = Object.values(ROUTES) as [Route, ...Route[]]

const targetSchema = z.union([
  z.object({ kind: z.literal('anchor'), anchor: z.enum(ANCHOR_VALUES) }),
  z.object({ kind: z.literal('route'), route: z.enum(ROUTE_VALUES) }),
  z.object({ kind: z.literal('page'), page: z.enum(['/', '/demo']) }),
])

const navConfigSchema = z.object({
  brand: z.object({
    name: z.string().min(1).max(24),
    tagline: z.string().min(1).max(24),
  }),
  items: z.array(
    z.object({
      id: z.enum(['highlights', 'spots', 'scenes', 'how', 'community']),
      label: z.string().min(2).max(16),
      target: targetSchema,
      flag: z.enum(['AI_CHAT', 'ALWAYS']),
    }),
  ),
  groups: z.array(
    z.object({
      id: z.enum(['product', 'explore', 'developers', 'legal']),
      title: z.string().min(2).max(16),
      links: z.array(
        z.object({
          label: z.string().min(2).max(16),
          target: targetSchema,
          flag: z.enum(['AI_CHAT', 'ALWAYS']).optional(),
        }),
      ),
    }),
  ),
  social: z.array(
    z.object({
      id: z.literal('github'),
      label: z.string().min(1).max(16),
      href: z.string().startsWith('https://'),
      icon: z.enum(['github']),
    }),
  ),
})

function assertNavConfig(raw: unknown) {
  return navConfigSchema.parse(raw)
}

const NAV_ITEMS_RAW: NavItem[] = [
  { id: 'highlights', label: 'Highlights', target: { kind: 'anchor', anchor: HOME_ANCHORS.HIGHLIGHTS }, flag: 'ALWAYS' },
  { id: 'spots', label: 'Top spots', target: { kind: 'anchor', anchor: HOME_ANCHORS.TOP_SPOTS }, flag: 'ALWAYS' },
  { id: 'scenes', label: 'AI scenes', target: { kind: 'anchor', anchor: HOME_ANCHORS.AI_SCENES }, flag: 'AI_CHAT' },
  { id: 'how', label: 'How it works', target: { kind: 'anchor', anchor: HOME_ANCHORS.HOW_IT_WORKS }, flag: 'ALWAYS' },
  { id: 'community', label: 'Community', target: { kind: 'route', route: ROUTES.COMMUNITY }, flag: 'ALWAYS' },
]

const FOOTER_GROUPS_RAW: FooterGroup[] = [
  {
    id: 'product',
    title: 'Product',
    links: [
      { label: 'Highlights', target: { kind: 'anchor', anchor: HOME_ANCHORS.HIGHLIGHTS } },
      { label: 'Top spots', target: { kind: 'anchor', anchor: HOME_ANCHORS.TOP_SPOTS } },
      { label: 'How it works', target: { kind: 'anchor', anchor: HOME_ANCHORS.HOW_IT_WORKS } },
      {
        label: 'AI prompt scenes',
        target: { kind: 'anchor', anchor: HOME_ANCHORS.AI_SCENES },
        flag: 'AI_CHAT',
      },
    ],
  },
  {
    id: 'explore',
    title: 'Explore',
    links: [
      { label: 'Guides', target: { kind: 'route', route: ROUTES.GUIDES } },
      { label: 'Community', target: { kind: 'route', route: ROUTES.COMMUNITY } },
      { label: 'AI Assistant', target: { kind: 'route', route: ROUTES.AI_CHAT }, flag: 'AI_CHAT' },
    ],
  },
  {
    id: 'developers',
    title: 'Developers',
    links: [
      { label: 'Component demo', target: { kind: 'page', page: '/demo' } },
      { label: 'Home', target: { kind: 'page', page: '/' } },
    ],
  },
  // design D-7：法务链接与承载页同批交付（三条路径均在本单元静态直出，非死链）。
  {
    id: 'legal',
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', target: { kind: 'route', route: ROUTES.PRIVACY } },
      { label: 'Terms of Use', target: { kind: 'route', route: ROUTES.TERMS } },
      { label: 'Contact', target: { kind: 'route', route: ROUTES.CONTACT } },
    ],
  },
]

const FOOTER_SOCIAL_RAW: FooterSocial[] = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/Lieyang444/first', icon: 'github' },
]

// 构建期即校验（同 hero.config / feature-nav 口径：非法配置不留到运行时）
assertNavConfig({
  brand: BRAND,
  items: NAV_ITEMS_RAW,
  groups: FOOTER_GROUPS_RAW,
  social: FOOTER_SOCIAL_RAW,
})

export const NAV_ITEMS: NavItem[] = NAV_ITEMS_RAW
export const FOOTER_GROUPS: FooterGroup[] = FOOTER_GROUPS_RAW
export const FOOTER_SOCIAL: FooterSocial[] = FOOTER_SOCIAL_RAW

/** 判别式 → href：唯一的 href 生成点，锚点分支强制经过 homeAnchorHref() */
export function navHref(target: NavTarget): string {
  switch (target.kind) {
    case 'anchor':
      return homeAnchorHref(target.anchor)
    case 'route':
      return target.route
    case 'page':
      return target.page
  }
}

/** 与 AiSceneCards / Hero 主 CTA 消费同一 FEATURES：关则整项不出现（不是 display:none） */
export function visibleNavItems(items: NavItem[] = NAV_ITEMS): NavItem[] {
  return items.filter((item) => (item.flag === 'ALWAYS' ? true : FEATURES[item.flag]))
}

/** 页脚同理：先摘 AI 链接，再摘因此变空的分组（不留只有标题的空列） */
export function visibleFooterGroups(groups: FooterGroup[] = FOOTER_GROUPS): FooterGroup[] {
  return groups
    .map((group) => ({
      ...group,
      links: group.links.filter((link) => (link.flag === 'AI_CHAT' ? FEATURES.AI_CHAT : true)),
    }))
    .filter((group) => group.links.length > 0)
}
