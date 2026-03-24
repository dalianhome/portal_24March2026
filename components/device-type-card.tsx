import type { DeviceCategoryInfo } from '@/lib/gateway-queries'

const STATUS = {
  active:  { dot: 'bg-emerald-500 animate-pulse', text: 'text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800', label: 'Live' },
  idle:    { dot: 'bg-amber-400',                 text: 'text-amber-600 dark:text-amber-400',     badge: 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800',           label: 'Idle' },
  offline: { dot: 'bg-zinc-400',                  text: 'text-zinc-400',                          badge: 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700',               label: 'No data' },
}

// Minimal SVG icons keyed by category key
const ICONS: Record<string, React.ReactNode> = {
  iaq: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0Z"/>
      <path d="M10 6v4l2.5 2.5"/>
    </svg>
  ),
  hcho: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M10 3v14M6 7h8M5 13h10"/>
      <circle cx="10" cy="10" r="7"/>
    </svg>
  ),
  vibration: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M2 10h2l2-5 3 10 3-8 2 3h4"/>
    </svg>
  ),
  xs770a: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M2 10h2l2-5 3 10 3-8 2 3h4"/>
    </svg>
  ),
  dragino_temp: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M10 3v9.5M7 15.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z"/>
      <path d="M13 7h2M13 10h2M13 4h2"/>
    </svg>
  ),
  sensecap: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M10 3v9.5M7 15.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z"/>
      <path d="M13 7h2M13 10h2M13 4h2"/>
    </svg>
  ),
  flow: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M3 10c0-3 2-5 7-5s7 2 7 5-2 5-7 5-7-2-7-5Z"/>
      <path d="M10 7v6M7 10h6"/>
    </svg>
  ),
  sleep: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M12 3a6 6 0 0 0 0 12 6 6 0 0 1-7.2-7.9A6 6 0 0 0 12 3Z"/>
    </svg>
  ),
  esd: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M11 3 7 11h5l-3 6 8-10h-5l3-4h-4Z"/>
    </svg>
  ),
}

function formatRows(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'k'
  return String(n)
}

function formatAge(date: Date | null): string {
  if (!date) return '—'
  const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60_000)
  if (mins < 1)    return 'Just now'
  if (mins < 60)   return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)    return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function DeviceTypeCard({ cat }: { cat: DeviceCategoryInfo }) {
  const s = STATUS[cat.status]
  const icon = ICONS[cat.key] ?? ICONS.iaq

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="shrink-0 w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400">
            {icon}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate leading-snug">
              {cat.label}
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate mt-0.5">
              {cat.description}
            </p>
          </div>
        </div>
        <span className={`shrink-0 ml-2 flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${s.badge} ${s.text}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
          {s.label}
        </span>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/50 px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-500 font-medium">Devices</p>
          <p className="text-xl font-bold font-mono tabular-nums text-zinc-800 dark:text-zinc-200 mt-0.5">
            {cat.device_count}
          </p>
        </div>
        <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/50 px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-500 font-medium">Records</p>
          <p className="text-xl font-bold font-mono tabular-nums text-zinc-800 dark:text-zinc-200 mt-0.5">
            {formatRows(cat.row_count)}
          </p>
        </div>
      </div>

      {/* Last seen */}
      <div className="mt-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <span className="text-xs text-zinc-400 dark:text-zinc-500">Last data</span>
        <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{formatAge(cat.last_seen)}</span>
      </div>
    </div>
  )
}
