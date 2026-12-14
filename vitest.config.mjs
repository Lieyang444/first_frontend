// Next.js 官方推荐的 Vitest 配方（app router + jsdom + RTL 预留），别名与 jsconfig.json 保持一致。
import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src/', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    // 默认 5000ms 在本机不成立：styling.test.mjs 会并行触发一次完整 next build（多进程占满 CPU），
    // 令同批次里首个动态 import 的用例（如 flag-consistency）超时假失败。
    // 只放宽执行预算，不放宽任何断言；构建自身耗时由该文件内 beforeAll 的 240s hook 预算承接。
    testTimeout: 15000,
    // tests/e2e 是 Playwright 的用例，不是 vitest 的：默认 include 覆盖所有 *.spec.ts，
    // 会把 spec 收进来并在 jsdom 里以「Playwright Test did not expect test.describe() to be called here」
    // 整栈红掉（实测退出码 1），即 make verify 被 E2E 工具链污染。
    // 这里刻意只加排除、不收窄 include：把 include 钉到 src/__tests__ 会让日后放在别处的
    // 单测被静默跳过（不跑比跑错更坏），而排除项一旦失效，上面那条错误会立刻响。
    // 展开 configDefaults.exclude 是必须的——exclude 是整体替换默认值，不是追加。
    exclude: [...configDefaults.exclude, 'tests/e2e/**'],
  },
})
