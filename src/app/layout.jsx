// 根布局：承担原 index.html + main.js 的容器职责（html 属性、metadata、挂载点）。
// 首页改版单元：挂上全站顶部导航与页脚（标准首页布局的"顶栏 + 主体 + 页脚"骨架），
// 并给主体一个 #main 锚点，供导航栏"跳到主要内容"跳转链接使用。
// 断言纪律：`import './globals.css'` 的确切形式由 styling.test.mjs 锁定，勿改成别名路径。
import './globals.css';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';

export const metadata = {
  title: {
    default: 'TripCopilot · 中国旅行 AI 副驾',
    template: '%s · TripCopilot',
  },
  description:
    '行前把签证、支付、火车、菜单问明白，落地继续追问。首页 Top 10 热门景点按近 7 天真实查询量排序。',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body className="flex min-h-screen flex-col antialiased">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
