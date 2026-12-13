// Tailwind CSS v4 官方 Next.js 集成：插件名必须是 @tailwindcss/postcss（v3 的 "tailwindcss" 名会构建失败）。
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
