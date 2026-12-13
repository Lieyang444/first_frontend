// 路由常量单一来源（homepage-hero D-1/D-2：本文件由 add-homepage-hero 创建并拥有）。
// AI 助手页本体随 homepage-ai-entry 单元交付；短期 /assistant 404 属预期中间态，
// 改名防护 = 引用处类型收窄编译失败 + CI 死链检查（ai-entry 规格承接）。
export const ROUTES = {
  AI_CHAT: '/assistant',
  // add-homepage-feature-nav design D-1：社区/攻略目标页未交付，短期 404 属预期中间态
  // （同 /assistant 先例：改名防护 = 引用处类型收窄编译失败 + CI 死链检查）。
  COMMUNITY: '/community',
  GUIDES: '/spots',
  // redesign-homepage-overseas-market design D-7：页脚法务链接与承载页同批交付——
  // 只加链接会新增三条死链，故本单元同时建 /privacy /terms /contact 静态直出承载页。
  PRIVACY: '/privacy',
  TERMS: '/terms',
  CONTACT: '/contact',
} as const

// add-homepage-top-spots design D-12：详情页是"前缀 + 动态 id"，不是可枚举的静态路由，
// 故不进 Route 联合（否则会稀释联合的穷尽性价值），只提供前缀给 spotDetailHref() 拼。
export const SPOT_DETAIL_PREFIX = ROUTES.GUIDES

// href 等一切"站内路由"的类型收紧到此联合，禁止裸字符串（规格 §3）。
export type Route = (typeof ROUTES)[keyof typeof ROUTES]

// 与 AI 域的共享契约常量（homepage-ai-entry 规格 §4：与路由常量同文件管理）。
// 场景卡/CTA 预置问题经 ?q= 透传；编码方式 URLSearchParams、长度上限 2048 字节，
// 契约唯一出处 = openspec/homepage/homepage-ai-entry.md §4，AI 域不得反向修改。
export const AI_QUERY_PARAM = 'q' as const
