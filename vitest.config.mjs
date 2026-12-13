// Next.js 官方推荐的 Vitest 配方（app router + jsdom + RTL 预留），别名与 jsconfig.json 保持一致。
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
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
  },
})
