// 首页锚点 id 的单一真值（add-homepage-top-spots design D-5）。
// Hero 次级 CTA 的 href 与区块/骨架容器的 id 两侧都取这里的常量，避免手抄字符串漂移；
// "字面量只允许出现在本文件"由 __tests__/home-anchor.test.tsx 扫源断言。
// 首页改版单元扩充：导航栏/页脚要能把用户投到具体区块，故把各区块容器 id 一并收进来，
// 避免页脚/导航手抄字符串（区块 id 字面量从此只存在于本文件；top-spots 那条由
// __tests__/home-anchor.test.tsx 持续执行，其余靠渲染断言互锁）。
export const HOME_ANCHORS = {
  TOP_SPOTS: 'top-spots',
  AI_SCENES: 'ai-scenes',
  FEATURE_NAV: 'feature-nav',
  HIGHLIGHTS: 'highlights',
  // redesign-homepage-overseas-market（homepage-trust ADDED）：使用流程分区，
  // 位置在亮点之后、不移动任何既有 id（delta 需求 1）。
  HOW_IT_WORKS: 'how-it-works',
} as const

export type HomeAnchor = (typeof HOME_ANCHORS)[keyof typeof HOME_ANCHORS]

/** 站内锚点 href：常量本身是不带 # 的 id（可直接当容器 id 用），拼 href 时才加 #。 */
export function homeAnchorHref(anchor: HomeAnchor): string {
  return `#${anchor}`
}
