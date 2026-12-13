// 薄 BFF 模式（change: migrate-frontend-to-nextjs）：
// /api/* 全部由 src/app/api/**/route.js 薄转发层承接，因此不再配置 rewrites——
// Route Handler 与同路径 rewrite 会重叠（Handler 优先命中），二者并存极易造成行为混淆。
// 新增后端接口时：在 src/app/api/ 下补对应 route.js，并只在 handler 内做转发，不加业务逻辑。
// 远程图片域名白名单由 NEXT_IMAGE_HOSTS 派生（add-homepage-top-spots design D-8）：
// 未设置 → 空数组，即不放开任何远程域名（不给 `*` 通配兜底），解析规则在 next-image-hosts.mjs 可单测。
import { remotePatternsFrom } from './next-image-hosts.mjs';

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: remotePatternsFrom(process.env.NEXT_IMAGE_HOSTS),
  },
};

export default nextConfig;
