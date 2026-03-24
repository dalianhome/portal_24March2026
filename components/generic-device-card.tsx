// components/generic-device-card.tsx
import type { DeviceRow } from '@/lib/device-pages'

const STATUS_STYLES = {
  active:  { dot: 'bg-emerald-500 animate-pulse', ring: '', border: 'border-zinc-200 dark:border-zinc-800', label: 'Active',  text: 'text-emerald-600 dark:text-emerald-400' },
  idle:    { dot: 'bg-amber-400',                 ring: '', border: 'border-zinc-200 dark:border-zinc-800', label: 'Idle',    text: 'text-amber-600  dark:text-amber-400'  },
  offline: { dot: 'bg-zinc-400',                  ring: '', border: 'border-zinc-200 dark:border-zinc-800', label: 'Offline', text: 'text-zinc-500   dark:text-zinc-400'   },
}

function fmt(value: number | null, decimals: number, unit: string): string {
  if (value === null) return '—'
  return `${value.toFixed(decimals)} ${unit}`.trim()
}

function formatTime(d: Date | null): string {
  if (!d) return 'Never'
  const mins = Math.max(0, Math.floor((Date.now() - new Date(d).getTime()) / 60_000))
  if (mins < 1)  return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

// ── Battery icon ─────────────────────────────────────────────────────────────
function isBatteryPct(col: string, unit: string) {
  return unit === '%' && col.toLowerCase().includes('bat')
}

function batteryColor(pct: number) {
  if (pct > 50) return { fill: '#10b981', text: 'text-emerald-600 dark:text-emerald-400' }
  if (pct > 20) return { fill: '#f59e0b', text: 'text-amber-500 dark:text-amber-400' }
  return         { fill: '#ef4444', text: 'text-rose-600 dark:text-rose-400' }
}

function BatteryIcon({ pct }: { pct: number }) {
  const { fill } = batteryColor(pct)
  const fillW = Math.round((Math.min(Math.max(pct, 0), 100) / 100) * 13)
  return (
    <svg width="22" height="12" viewBox="0 0 22 12" fill="none" className="shrink-0">
      <rect x="0.5" y="0.5" width="18" height="11" rx="2" stroke="currentColor" strokeOpacity="0.4"/>
      <rect x="19" y="3.5" width="2.5" height="5" rx="1" fill="currentColor" fillOpacity="0.35"/>
      {fillW > 0 && <rect x="2" y="2" width={fillW} height="8" rx="1" fill={fill}/>}
    </svg>
  )
}

function BatteryRow({ col, value, unit, decimals }: { col: string; value: number | null; unit: string; decimals: number }) {
  if (value === null) {
    return (
      <div className="flex items-center justify-between py-1.5">
        <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium tracking-wide uppercase">Battery</span>
        <span className="text-zinc-400 text-sm">—</span>
      </div>
    )
  }
  const { text } = batteryColor(value)
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium tracking-wide uppercase">Battery</span>
      <div className={`flex items-center gap-2 ${text}`}>
        <BatteryIcon pct={value} />
        <span className="font-mono text-sm font-semibold tabular-nums">{value.toFixed(decimals)}%</span>
      </div>
    </div>
  )
}

// ── Gateway badge ─────────────────────────────────────────────────────────────
function GatewayBadge({ id }: { id: string }) {
  const short = id.length > 16 ? id.slice(0, 7) + '…' + id.slice(-6) : id
  return (
    <span
      title={`Gateway: ${id}`}
      className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-400 dark:text-zinc-600 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded-md"
    >
      <svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <path d="M8 9v5M6 14h4"/>
        <path d="M4.5 7.5a5 5 0 0 1 7 0"/>
        <path d="M2 5a8.5 8.5 0 0 1 12 0"/>
        <circle cx="8" cy="9" r="1" fill="currentColor" stroke="none"/>
      </svg>
      {short}
    </span>
  )
}

// ── Alert / Warn badge ────────────────────────────────────────────────────────
function AlertBadge({ level }: { level: 'alert' | 'warn' }) {
  const isAlert = level === 'alert'
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md ${
      isAlert
        ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800'
        : 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800'
    }`}>
      <svg width="8" height="8" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 1.5L15 14H1L8 1.5Z"/>
        <rect x="7.25" y="6" width="1.5" height="4.5" rx="0.5" fill="white"/>
        <rect x="7.25" y="11.5" width="1.5" height="1.5" rx="0.5" fill="white"/>
      </svg>
      {isAlert ? 'Alert' : 'Warn'}
    </span>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function GenericDeviceCard({ device }: { device: DeviceRow }) {
  const s = STATUS_STYLES[device.status] ?? STATUS_STYLES.offline
  const hasAlert = device.metrics.some(m => m.alert)
  const hasWarn  = !hasAlert && device.metrics.some(m => m.warn)

  const borderClass = hasAlert
    ? 'border-rose-200 dark:border-rose-900'
    : hasWarn
    ? 'border-amber-200 dark:border-amber-900'
    : 'border-zinc-200 dark:border-zinc-800'

  const shadowClass = hasAlert
    ? 'shadow-rose-100 dark:shadow-rose-950'
    : hasWarn
    ? 'shadow-amber-100 dark:shadow-amber-950'
    : ''

  return (
    <div className={`card card-hover relative rounded-xl border bg-white dark:bg-zinc-900 p-4 transition-all duration-150 ${borderClass}`}>

      {/* Colored accent bar at top */}
      {(hasAlert || hasWarn) && (
        <div className={`absolute top-0 left-0 right-0 h-[3px] rounded-t-xl ${hasAlert ? 'bg-rose-500' : 'bg-amber-400'}`} />
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate font-mono">
            {device.device_id}
          </p>
          {device.gateway_id && (
            <div className="mt-1">
              <GatewayBadge id={device.gateway_id} />
            </div>
          )}
        </div>
        <div className="ml-2 flex flex-col items-end gap-1 shrink-0">
          {hasAlert && <AlertBadge level="alert" />}
          {hasWarn  && <AlertBadge level="warn"  />}
          <span className={`flex items-center gap-1.5 text-xs font-medium ${s.text}`}>
            <span className={`inline-block h-2 w-2 rounded-full ${s.dot}`} />
            {s.label}
          </span>
        </div>
      </div>

      {/* Metrics */}
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {device.metrics.map(m => {
          if (isBatteryPct(m.col, m.unit)) {
            return <BatteryRow key={m.col} col={m.col} value={m.value} unit={m.unit} decimals={m.decimals} />
          }
          const color = m.alert ? 'text-rose-600 dark:text-rose-400'
                      : m.warn  ? 'text-amber-600 dark:text-amber-400'
                      : 'text-zinc-900 dark:text-zinc-100'
          return (
            <div key={m.col} className="flex items-baseline justify-between py-1">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium tracking-wide uppercase">
                {m.label}
              </span>
              <span className={`font-mono text-sm font-semibold tabular-nums ${color}`}>
                {fmt(m.value, m.decimals, m.unit)}
              </span>
            </div>
          )
        })}
      </div>

      {/* Footer */}
      <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-600 font-medium">Last seen</span>
        <span className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500 font-mono">
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="8" cy="8" r="6.5"/><path d="M8 4.5v4l2.5 1.5"/>
          </svg>
          {formatTime(device.last_seen)}
        </span>
      </div>
    </div>
  )
}
