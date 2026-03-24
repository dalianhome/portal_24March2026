// app/(dashboard)/alerts/page.tsx
import Link from 'next/link'
import { CATEGORIES } from '@/lib/category-registry'
import { getLatestDeviceReadings } from '@/lib/device-pages'

// ── Types ──────────────────────────────────────────────────────────────────
type AlarmRow = {
  severity:      'alert' | 'warn'
  categoryKey:   string
  categoryLabel: string
  deviceId:      string
  metricLabel:   string
  value:         number
  threshold:     number
  unit:          string
  decimals:      number
  lastSeen:      Date | null
}

// ── Data fetch + flatten ───────────────────────────────────────────────────
async function getAlarmRows(): Promise<AlarmRow[]> {
  const rows: AlarmRow[] = []

  await Promise.all(
    CATEGORIES.map(async cat => {
      try {
        const devices = await getLatestDeviceReadings(cat)
        for (const device of devices) {
          for (const m of device.metrics) {
            if (!m.alert && !m.warn) continue
            if (m.value === null) continue
            const def = cat.metrics.find(d => d.col === m.col)
            const threshold = m.alert ? (def?.alertAbove ?? 0) : (def?.warnAbove ?? 0)
            rows.push({
              severity:      m.alert ? 'alert' : 'warn',
              categoryKey:   cat.key,
              categoryLabel: cat.label,
              deviceId:      device.device_id,
              metricLabel:   m.label,
              value:         m.value,
              threshold,
              unit:          m.unit,
              decimals:      m.decimals,
              lastSeen:      device.last_seen,
            })
          }
        }
      } catch { /* skip failed categories */ }
    })
  )

  // Sort: alert first, then warn; within each group, oldest last_seen first
  rows.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'alert' ? -1 : 1
    const aTime = a.lastSeen?.getTime() ?? 0
    const bTime = b.lastSeen?.getTime() ?? 0
    return bTime - aTime
  })

  return rows
}

function formatAge(date: Date | null): string {
  if (!date) return '—'
  const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60_000)
  if (mins < 1)   return 'Just now'
  if (mins < 60)  return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)   return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function formatTs(date: Date | null): string {
  if (!date) return '—'
  return new Date(date).toLocaleString('en-SG', { dateStyle: 'short', timeStyle: 'short' })
}

// ── Page ──────────────────────────────────────────────────────────────────
export default async function AlertsPage() {
  const alarms = await getAlarmRows()

  const alertRows = alarms.filter(r => r.severity === 'alert')
  const warnRows  = alarms.filter(r => r.severity === 'warn')

  // Unique devices affected
  const affectedDevices = new Set(alarms.map(r => r.deviceId)).size

  return (
    <div className="space-y-5">

      {/* ── Page header ── */}
      <div>
        <h1 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">Alarm Console</h1>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
          Live threshold violations — metric-level view
        </p>
      </div>

      {/* ── KPI ribbon ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard
          label="Active Alerts"
          value={alertRows.length}
          icon={<AlertTriangleIcon />}
          active={alertRows.length > 0}
          activeColor="bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800"
          activeValue="text-rose-600 dark:text-rose-400"
          activeIcon="text-rose-500 bg-rose-100 dark:bg-rose-900/50"
        />
        <KpiCard
          label="Warnings"
          value={warnRows.length}
          icon={<WarningIcon />}
          active={warnRows.length > 0}
          activeColor="bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800"
          activeValue="text-amber-600 dark:text-amber-400"
          activeIcon="text-amber-500 bg-amber-100 dark:bg-amber-900/50"
        />
        <KpiCard
          label="Devices Affected"
          value={affectedDevices}
          icon={<DeviceIcon />}
          active={affectedDevices > 0}
          activeColor="bg-zinc-50 dark:bg-zinc-800/60 border-zinc-300 dark:border-zinc-700"
          activeValue="text-zinc-800 dark:text-zinc-200"
          activeIcon="text-zinc-500 bg-zinc-100 dark:bg-zinc-800"
        />
        <KpiCard
          label="Monitored Types"
          value={CATEGORIES.length}
          icon={<SensorIcon />}
          active={false}
          activeColor=""
          activeValue="text-zinc-500"
          activeIcon="text-zinc-400 bg-zinc-100 dark:bg-zinc-800"
        />
      </div>

      {/* ── Status banner ── */}
      {alarms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 py-14 text-center">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-500 mb-3">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">All systems normal</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">No threshold violations detected across {CATEGORIES.length} sensor types.</p>
        </div>
      ) : (

        /* ── Alarm list table ── */
        <div className="card rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">

          {/* Table — fixed columns, no stretching */}
          <table className="w-full table-fixed text-xs">
            <colgroup>
              <col style={{ width: '3px' }} />
              <col style={{ width: '72px' }} />
              <col style={{ width: '30%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '52px' }} />
            </colgroup>

            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                <th />
                <th className="px-3 py-2 text-left font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Sev.</th>
                <th className="px-3 py-2 text-left font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Device · Category</th>
                <th className="px-3 py-2 text-left font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Metric</th>
                <th className="px-3 py-2 text-right font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Value</th>
                <th className="px-3 py-2 text-right font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Threshold</th>
                <th className="px-3 py-2 text-right font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Last seen</th>
                <th className="px-3 py-2 text-right font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {alarms.map((row, i) => {
                const isAlert = row.severity === 'alert'
                const excess = row.threshold > 0
                  ? Math.round(((row.value - row.threshold) / row.threshold) * 100)
                  : null

                return (
                  <tr
                    key={i}
                    className={`transition-colors hover:brightness-[0.97] dark:hover:brightness-110 ${
                      isAlert ? 'bg-rose-50/50 dark:bg-rose-950/10' : 'bg-amber-50/40 dark:bg-amber-950/10'
                    }`}
                  >
                    {/* Left accent bar */}
                    <td className={`p-0 ${isAlert ? 'bg-rose-500' : 'bg-amber-400'}`} />

                    {/* Severity */}
                    <td className="px-3 py-2">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        isAlert
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                      }`}>
                        <svg width="7" height="7" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M8 1.5L14.5 13H1.5L8 1.5Z"/>
                          <rect x="7.25" y="5.5" width="1.5" height="4" rx="0.5" fill="white"/>
                          <rect x="7.25" y="10.5" width="1.5" height="1.5" rx="0.5" fill="white"/>
                        </svg>
                        {isAlert ? 'ALERT' : 'WARN'}
                      </span>
                    </td>

                    {/* Device · Category */}
                    <td className="px-3 py-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold font-mono text-zinc-800 dark:text-zinc-200 truncate">{row.deviceId}</span>
                        <span className="shrink-0 text-zinc-300 dark:text-zinc-700">·</span>
                        <span className="text-zinc-400 dark:text-zinc-500 truncate">{row.categoryLabel}</span>
                      </div>
                    </td>

                    {/* Metric */}
                    <td className="px-3 py-2">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">{row.metricLabel}</span>
                      {excess !== null && (
                        <span className={`ml-1.5 text-[10px] font-semibold ${isAlert ? 'text-rose-500' : 'text-amber-500'}`}>
                          +{excess}%
                        </span>
                      )}
                    </td>

                    {/* Value */}
                    <td className="px-3 py-2 text-right">
                      <span className={`font-bold font-mono tabular-nums ${isAlert ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {row.value.toFixed(row.decimals)}
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-600 ml-0.5">{row.unit}</span>
                    </td>

                    {/* Threshold */}
                    <td className="px-3 py-2 text-right">
                      <span className="font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                        {row.threshold.toFixed(row.decimals)}
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-600 ml-0.5">{row.unit}</span>
                    </td>

                    {/* Last seen */}
                    <td className="px-3 py-2 text-right">
                      <span className="font-mono text-zinc-500 dark:text-zinc-400">{formatAge(row.lastSeen)}</span>
                    </td>

                    {/* Action */}
                    <td className="px-3 py-2 text-right">
                      <Link
                        href={`/devices/${row.categoryKey}`}
                        className="text-[10px] font-semibold text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 px-2 py-1 rounded transition-colors"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Footer */}
          <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-2 flex items-center justify-between">
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {alarms.length} condition{alarms.length !== 1 ? 's' : ''} active
              {alertRows.length > 0 && <span className="ml-2 text-rose-500 font-semibold">{alertRows.length} alert</span>}
              {warnRows.length > 0 && <span className="ml-2 text-amber-500 font-semibold">{warnRows.length} warn</span>}
            </span>
            <span className="text-[10px] text-zinc-300 dark:text-zinc-600 font-mono">severity · newest first</span>
          </div>
        </div>
      )}
    </div>
  )
}

// ── KPI card ──────────────────────────────────────────────────────────────
function KpiCard({ label, value, icon, active, activeColor, activeValue, activeIcon }: {
  label: string; value: number; icon: React.ReactNode
  active: boolean; activeColor: string; activeValue: string; activeIcon: string
}) {
  return (
    <div className={`card rounded-xl border px-4 py-3.5 flex items-center gap-3.5 transition-colors ${
      active && activeColor ? activeColor : 'border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900'
    }`}>
      <div className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${activeIcon}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-0.5">{label}</p>
        <p className={`text-xl font-bold font-mono tabular-nums leading-none ${active ? activeValue : 'text-zinc-400 dark:text-zinc-600'}`}>
          {value}
        </p>
      </div>
    </div>
  )
}

// ── Icons ─────────────────────────────────────────────────────────────────
function AlertTriangleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  )
}
function WarningIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  )
}
function DeviceIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
    </svg>
  )
}
function SensorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5a7.5 7.5 0 0 1 15 0"/>
      <path d="M7.5 13.5a4.5 4.5 0 0 1 9 0"/>
      <path d="M10.5 10.5a1.5 1.5 0 0 1 3 0"/><line x1="12" y1="12" x2="12" y2="21"/>
    </svg>
  )
}
