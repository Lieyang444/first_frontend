import { defineConfig } from '@playwright/test'

/**
 * E2E 配置。依赖、配置与用例同在 frontend 这个 node 项目里（frontend/tests/e2e/）：
 * Playwright 用自身 require 解析用例里的 `import '@playwright/test'`，用例若放到
 * frontend/node_modules 之外（如仓库级 tests/）会直接 Cannot find module 而一条也跑不起来，
 * 实测确认；故「跨仓的脚本测试」留在 tests/unit，「前端页面 E2E」归 frontend/tests/e2e。
 *
 * 入口是 make e2e（scripts/e2e.sh），它负责前置检查与端口注入；本文件只描述「怎么跑」。
 * 刻意不配 webServer：服务的生命周期由 make dev-up / make dev-down 独占管理，
 * 测试进程再起一份会造成两份 next、端口归属混乱，且 dev-down 认不到那份进程。
 */

/** 基址唯一来源是环境变量，与 scripts/dev-up.sh 的 FRONTEND_PORT 同源；不硬编码 3000。 */
const PORT = process.env.FRONTEND_PORT ?? '3000'
const BASE_URL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${PORT}`

export default defineConfig({
  testDir: './tests/e2e',
  // 每条用例自行 goto、不共享可变状态（本目录的硬约定），故可并行；
  // 并行度默认 2：CI/低配机器用 E2E_WORKERS=1 收敛，避免两份 next 渲染争抢导致抖动。
  fullyParallel: true,
  workers: Number(process.env.E2E_WORKERS ?? 2),
  // 抖动靠 retries 掩盖会掩盖真缺陷；本仓判据全部来自定稿文案与产物结构，失败即需查明。
  retries: 0,
  forbidOnly: true,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  // 报告写进 .run/（已被 .gitignore 忽略），不新增需维护的忽略项。
  outputDir: '../.run/playwright-artifacts',
  reporter: [['list'], ['html', { open: 'never', outputFolder: '../.run/playwright-report' }]],
  use: {
    baseURL: BASE_URL,
    // 失败留证据：trace + 截图；视频对定位文案/样式问题帮助小但很占空间。
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      // 未显式 test.use 的 describe 走这个默认视口；两个「截断」用例各自钉 1280×720 与 390×844。
      use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } },
    },
  ],
})
