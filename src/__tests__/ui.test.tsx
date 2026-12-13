// frontend-styling-stack spec：shadcn/ui 组件基线（Radix base，asChild 组合）。
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

describe('Button（Radix base asChild 组合）', () => {
  it('asChild 把子元素合并为单一按钮链接（href 透传、样式类合并）', () => {
    render(
      <Button asChild>
        <a href="/community">去社区</a>
      </Button>,
    )
    const el = screen.getByRole('link', { name: '去社区' })
    expect(el.tagName).toBe('A')
    expect(el.getAttribute('href')).toBe('/community')
    // Slot 合并：子元素应获得 Button 的样式类（cn 语义），且不再嵌套 button 元素
    expect(el.className).toMatch(/inline-flex/)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('常规渲染为 button 元素并携带 variant 类', () => {
    render(<Button variant="secondary">点我</Button>)
    const el = screen.getByRole('button', { name: '点我' })
    expect(el.tagName).toBe('BUTTON')
    expect(el.className).toMatch(/inline-flex/)
  })
})

describe('Card（基线容器）', () => {
  it('渲染卡片结构', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>热门景点</CardTitle>
        </CardHeader>
        <CardContent>Top 10</CardContent>
      </Card>,
    )
    expect(screen.getByText('热门景点')).toBeTruthy()
    expect(screen.getByText('热门景点').closest('div')).toBeTruthy()
    expect(screen.getByText('Top 10')).toBeTruthy()
  })
})
