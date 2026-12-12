// 薄 BFF 模式（change: migrate-frontend-to-nextjs）：
// /api/* 全部由 src/app/api/**/route.js 薄转发层承接，因此不再配置 rewrites——
// Route Handler 与同路径 rewrite 会重叠（Handler 优先命中），二者并存极易造成行为混淆。
// 新增后端接口时：在 src/app/api/ 下补对应 route.js，并只在 handler 内做转发，不加业务逻辑。
const nextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
