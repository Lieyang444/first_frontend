// 根布局：承担原 index.html + main.js 的容器职责（html 属性、metadata、挂载点）。
export const metadata = {
  title: 'my-first-project',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
