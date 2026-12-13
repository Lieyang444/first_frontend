// 首页锚点 id 的单一真值（add-homepage-top-spots design D-5）。
// Hero 次级 CTA 的 href 与区块/骨架容器的 id 两侧都取这里的常量，避免手抄字符串漂移；
// "字面量只允许出现在本文件"由 __tests__/home-anchor.test.tsx 扫源断言。
export const HOME_ANCHORS = {
  TOP_SPOTS: 'top-spots',
} as const

export type HomeAnchor = (typeof HOME_ANCHORS)[keyof typeof HOME_ANCHORS]

/** 站内锚点 href：常量本身是不带 # 的 id（可直接当容器 id 用），拼 href 时才加 #。 */
export function homeAnchorHref(anchor: HomeAnchor): string {
  return `#${anchor}`
}
