// 根布局：承担原 index.html + main.js 的容器职责（html 属性、metadata、挂载点）。
// 首页改版单元：挂上全站顶部导航与页脚（标准首页布局的"顶栏 + 主体 + 页脚"骨架），
// 并给主体一个 #main 锚点，供导航栏"跳到主要内容"跳转链接使用。
// 断言纪律：`import './globals.css'` 的确切形式由 styling.test.mjs 锁定，勿改成别名路径。
// redesign-homepage-overseas-market design D-2：全站英文是单一定位（不做 i18n / 语言切换），
// 故 html lang 固定 en，metadata 一并英文（面向入境中国的海外旅行者）。
import './globals.css';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';

export const metadata = {
  title: {
    default: 'TripCopilot · AI copilot for China',
    template: '%s · TripCopilot',
  },
  description:
    'Sort out visas, payments, trains and SIM cards before you fly, and keep asking once you land. The homepage Top 10 is ordered by views over the last 7 days.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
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
