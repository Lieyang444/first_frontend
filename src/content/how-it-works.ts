// redesign-homepage-overseas-market（homepage-trust ADDED 需求 1）：首页「使用流程」分区的
// 步骤数据单一来源。沿用 hero.config / ai-scenes 口径——构建期 zod parse，非法配置在 CI 即失败。
// 纪律：步骤只描述已交付路径（提问 → 直答 → 落地追问），不承诺未交付能力（自动订票、代办签证等）。
import { z } from 'zod'

/**
 * 全站英文（design D-2）：内容层可见文案 MUST NOT 含中日韩 ideograph。
 * 该闸口把"英文定位"从测试断言前移到构建期；标点（em dash / 弯引号）不在拦截范围内。
 */
const NO_CJK = /^[^\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]*$/

export interface HowItWorksStep {
  /** 稳定 key，用于 <li> 的 React key；不受 HOME_ANCHORS 纪律约束（不是锚点 id） */
  id: string
  /** ≤40 字符，步骤标题 */
  title: string
  /** ≤160 字符，步骤说明 */
  desc: string
}

export interface HowItWorksContent {
  /** ≤40 字符，区块标题（渲染为唯一 h2，design D-1d 定稿 "How it works"） */
  title: string
  /** ≤120 字符，区块辅助说明 */
  subtitle: string
  /** 3~4 步（delta 需求 1 钉死区间：少于 3 步不成流程，多于 4 步首屏放不下） */
  steps: HowItWorksStep[]
}

const stepSchema = z.object({
  // id 收紧到小写字母数字连字符，但**不**收成封闭联合：负例测试用 id: 'b' / 's0'
  // 命中"步数越界"这条判据，若此处是 enum 会让拦截理由错位。
  id: z.string().regex(/^[a-z0-9-]{1,24}$/),
  title: z.string().min(1).max(40).regex(NO_CJK, '步骤标题不得含 CJK 字符（全站英文）'),
  desc: z.string().min(10).max(160).regex(NO_CJK, '步骤说明不得含 CJK 字符（全站英文）'),
})

const howItWorksSchema = z.object({
  title: z.string().min(1).max(40).regex(NO_CJK, '区块标题不得含 CJK 字符（全站英文）'),
  subtitle: z.string().min(1).max(120).regex(NO_CJK, '区块说明不得含 CJK 字符（全站英文）'),
  steps: z.array(stepSchema).min(3, '流程至少 3 步').max(4, '流程至多 4 步'),
})

/** 负例入口（供测试与本模块自检）：任何违反即 throw → 构建失败 */
export function assertHowItWorks(raw: unknown): HowItWorksContent {
  return howItWorksSchema.parse(raw) as HowItWorksContent
}

export const HOW_IT_WORKS: HowItWorksContent = assertHowItWorks({
  title: 'How it works',
  subtitle: 'From your first question to the taxi rank, in one running thread',
  steps: [
    {
      id: 'ask',
      title: 'Ask in plain English',
      desc: 'Type the question the way you would say it out loud. No forms to fill, no filters to learn.',
    },
    {
      id: 'answer',
      title: 'Get the steps, not a link dump',
      desc: 'You get what to do, in what order, what to have ready — and the caveats most guides leave out.',
    },
    {
      id: 'act',
      title: 'Act on it while it still matters',
      desc: 'Before you fly that means visas and bookings. After you land it means taxis, menus and payments.',
    },
    {
      id: 'follow-up',
      title: 'Follow up in the same thread',
      desc: 'Each answer keeps the context, so the next question does not start from the beginning.',
    },
  ],
})
