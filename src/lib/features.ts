// 特性开关单一来源（homepage-ai-entry design D-2：与 routes.ts 分开——路由与开关是两个关注点，
// routes.ts 已被 hero 稳态规格钉为路由单一来源，不混装）。
// 消费方约定：AiSceneCards 与 Hero 主 CTA 在各自渲染入口检查同一常量（flag 一致性，规格 §3 异常路径 4）。
// 构建产物级翻转（双构建矩阵）移交 add-frontend-e2e-toolchain backlog。
export const FEATURES = {
  /** AI 助手未上线的区域整体隐藏：场景区块 + Hero 主 CTA 同开关 */
  AI_CHAT: true,
} as const
