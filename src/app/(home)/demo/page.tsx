'use client'
// 由 src/app/page.jsx 逻辑等价迁移（homepage-hero design D-5：首页让位 Hero，demo 挂 /demo，
// demo-api MODIFIED delta 记录挂载路径变更）。loading / ok / error 三态互斥语义与
// 薄 BFF（/api/hello）链路零改动；借迁移顺路转 .tsx 纳入 strict 底座。
import { useEffect, useState } from 'react'
import { fetchHello } from '@/lib/api.js'

export default function DemoPage() {
  // 页面状态机：loading / ok / error 三态互斥，渲染按 status 输出对应段落
  const [status, setStatus] = useState('loading')
  // 成功时存后端返回的 message 文本；失败时存异常的字符串形式（供错误段落展示原因）
  const [message, setMessage] = useState('')

  // 挂载后拉取一次示例接口：无轮询无重试，失败即进入 error 态；卸载时丢弃在途响应
  useEffect(() => {
    let cancelled = false
    fetchHello()
      .then((text) => {
        if (cancelled) return
        setMessage(text)
        setStatus('ok')
      })
      .catch((err) => {
        if (cancelled) return
        setMessage(String(err))
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main>
      <h1>my-first-project</h1>
      {status === 'loading' && <p>Connecting to the backend…</p>}
      {status === 'ok' && <p id="hello-message">{message}</p>}
      {status === 'error' && <p id="hello-error">Backend unavailable: {message}</p>}
    </main>
  )
}
