import { useEffect, useState } from 'react'

const messages = {
  checking: 'Checking API…',
  online: 'API connected',
  offline: 'API unavailable',
}

export default function App() {
  const [status, setStatus] = useState<keyof typeof messages>('checking')

  useEffect(() => {
    const controller = new AbortController()

    async function checkHealth() {
      try {
        const response = await fetch('/api/health', {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]),
        })
        const healthy = response.ok && (await response.json()).status === 'ok'
        setStatus(healthy ? 'online' : 'offline')
      } catch {
        if (!controller.signal.aborted) setStatus('offline')
      }
    }

    void checkHealth()
    const timer = window.setInterval(checkHealth, 10000)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [])

  return (
    <main>
      <img src="/favicon.svg" width="112" height="112" alt="" />
      <h1>PRism</h1>
      <p role="status" className={status}>{messages[status]}</p>
      <a href="/api/docs">
        API docs
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </a>
    </main>
  )
}
