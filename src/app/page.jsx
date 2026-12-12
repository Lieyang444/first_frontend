'use client'
// 由 src/App.vue 等价重写（demo-api spec）：loading / ok / error 三态互斥，
// 数据经薄 BFF（/api/hello Route Handler）转发到 Spring Boot 后端。
import { useEffect, useState } from 'react'
import { fetchHello } from '@/lib/api.js'

export default function HomePage() {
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
      {status === 'loading' && <p>正在连接后端……</p>}
      {status === 'ok' && <p id="hello-message">{message}</p>}
      {status === 'error' && <p id="hello-error">后端不可用：{message}</p>}
    </main>
  );
}
