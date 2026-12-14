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
    // AVIF 排在 WebP 前：next/image 在本地按请求的 Accept 头协商，浏览器不支持 AVIF 自动回落 WebP。
    // 封面已是 6–15KB 的抽象渐变图，AVIF 对渐变带的条带抑制更好；本项目无 CDN，
    // 优化缓存翻倍只发生在 .next/cache，不入库，代价可接受。
    // 注意：这里放的是「优化器可输出的格式」，与 remotePatterns（允许哪些远程域名）是两件事。
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
