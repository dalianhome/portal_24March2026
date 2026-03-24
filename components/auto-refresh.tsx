'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const OPTIONS = [
  { label: '10s',  value: 10_000 },
  { label: '30s',  value: 30_000 },
  { label: '60s',  value: 60_000 },
  { label: '300s', value: 300_000 },
]

export function RefreshControl() {
  const router = useRouter()
  const [intervalMs, setIntervalMs] = useState(30_000)

  useEffect(() => {
    const id = setInterval(() => router.refresh(), intervalMs)
    return () => clearInterval(id)
  }, [router, intervalMs])

  return (
    <span className="inline-flex items-center gap-2 text-xs text-zinc-500">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
      Live ·
      <select
        value={intervalMs}
        onChange={e => setIntervalMs(Number(e.target.value))}
        className="bg-transparent text-xs text-zinc-500 border border-zinc-200 dark:border-zinc-700 rounded px-1 py-0.5 cursor-pointer focus:outline-none"
      >
        {OPTIONS.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </span>
  )
}
