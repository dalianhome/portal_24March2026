import type { GatewayInfo } from '@/lib/gateway-queries'

const STATUS = {
  active:  { dot: 'bg-emerald-500 animate-pulse', badge: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800', label: 'Active'  },
  idle:    { dot: 'bg-amber-400',                 badge: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800',             label: 'Idle'    },
  offline: { dot: 'bg-zinc-400',                  badge: 'text-zinc-500 bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700',                                    label: 'Offline' },
}

function formatAge(date: Date | null): string {
  if (!date) return 'Never'
  const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60_000)
  if (mins < 1)    return 'Just now'
  if (mins < 60)   return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)    return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function SignalIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
      <path d="M10 2.5a7.5 7.5 0 0 1 5.478 12.636l-.978-.978A6 6 0 1 0 4.5 10a5.978 5.978 0 0 0 1.284 3.694l-.978.978A7.5 7.5 0 0 1 10 2.5Z"/>
      <path d="M10 5.5a4.5 4.5 0 0 1 3.288 7.556l-.98-.98A3 3 0 1 0 7 10a2.99 2.99 0 0 0 .694 1.913l-.982.981A4.5 4.5 0 0 1 10 5.5Z"/>
      <circle cx="10" cy="10" r="1.5"/>
    </svg>
  )
}

function LocationIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <path d="M8 1.5C5.515 1.5 3.5 3.515 3.5 6c0 3.75 4.5 8.5 4.5 8.5S12.5 9.75 12.5 6c0-2.485-2.015-4.5-4.5-4.5Z"/>
      <circle cx="8" cy="6" r="1.5"/>
    </svg>
  )
}

export function GatewayCard({ gw }: { gw: GatewayInfo }) {
  const s = STATUS[gw.status]

  return (
    <div className="card card-hover rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 transition-all duration-150">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="shrink-0 w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400">
            <SignalIcon />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate font-mono">
              {gw.gateway_id}
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">LoRaWAN Gateway</p>
          </div>
        </div>
        <span className={`shrink-0 ml-2 text-xs font-medium px-2 py-0.5 rounded-full border ${s.badge}`}>
          {s.label}
        </span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/50 px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-500 font-medium">Devices</p>
          <p className="text-lg font-bold font-mono tabular-nums text-zinc-800 dark:text-zinc-200 mt-0.5">
            {gw.device_count}
          </p>
        </div>
        <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/50 px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-500 font-medium">Last Seen</p>
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mt-0.5">
            {formatAge(gw.last_seen)}
          </p>
        </div>
      </div>

      {/* Location */}
      {gw.latitude !== null && gw.longitude !== null && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500">
          <LocationIcon />
          <span className="font-mono">
            {gw.latitude.toFixed(5)}, {gw.longitude.toFixed(5)}
          </span>
        </div>
      )}

      {/* Status dot */}
      <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full shrink-0 ${s.dot}`} />
        <span className="text-xs text-zinc-400 dark:text-zinc-500">
          {gw.last_seen
            ? new Date(gw.last_seen).toLocaleString('en-SG', { dateStyle: 'short', timeStyle: 'short' })
            : 'No data received'}
        </span>
      </div>
    </div>
  )
}
