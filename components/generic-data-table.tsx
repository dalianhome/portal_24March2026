'use client'

import { useState, useMemo } from 'react'
import type { MetricDef } from '@/lib/category-registry'

type Row = Record<string, string | number | boolean | null>
type AlertFilter = 'all' | 'alert' | 'warn'

type Props = {
  data: Row[]
  timeCol: string
  deviceCol: string
  metrics: MetricDef[]
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function isBatteryPct(col: string, unit: string) {
  return unit === '%' && col.toLowerCase().includes('bat')
}

function BatteryIcon({ pct }: { pct: number }) {
  const clamped = Math.max(0, Math.min(100, pct))
  const fillW   = Math.round(clamped * 11 / 100)
  const color   = clamped > 50 ? '#22c55e' : clamped > 20 ? '#f59e0b' : '#ef4444'
  return (
    <svg width="20" height="11" viewBox="0 0 20 11" fill="none" style={{ display: 'inline', verticalAlign: 'middle' }}>
      <rect x="0.5" y="0.5" width="16" height="10" rx="1.5" stroke="#a1a1aa" strokeWidth="1" />
      <rect x="17" y="3.5" width="2.5" height="4" rx="0.5" fill="#a1a1aa" />
      <rect x="2" y="2" width={fillW} height="7" rx="0.5" fill={color} />
    </svg>
  )
}

function fmtCell(value: string | number | boolean | null, decimals: number): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'number') return value.toFixed(decimals)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Date(value).toLocaleString('en-SG', { hour12: false })
  }
  return String(value)
}

function metricColor(value: string | number | boolean | null, m: MetricDef): string {
  if (typeof value !== 'number') return 'text-zinc-700 dark:text-zinc-300'
  if (m.alertAbove !== undefined && value >= m.alertAbove) return 'text-rose-600 dark:text-rose-400'
  if (m.warnAbove  !== undefined && value >= m.warnAbove)  return 'text-amber-600 dark:text-amber-400'
  return 'text-zinc-700 dark:text-zinc-300'
}

function rowStatus(row: Row, metrics: MetricDef[]): 'alert' | 'warn' | 'ok' {
  let warn = false
  for (const m of metrics) {
    const v = row[m.col]
    if (typeof v !== 'number') continue
    if (m.alertAbove !== undefined && v >= m.alertAbove) return 'alert'
    if (m.warnAbove  !== undefined && v >= m.warnAbove)  warn = true
  }
  return warn ? 'warn' : 'ok'
}

function downloadCsv(rows: Row[], timeCol: string, deviceCol: string, metrics: MetricDef[]) {
  const cols    = [deviceCol, timeCol, ...metrics.map(m => m.col)]
  const headers = [deviceCol, 'timestamp', ...metrics.map(m => `${m.label}(${m.unit})`)]
  const lines   = [
    headers.join(','),
    ...rows.map(r => cols.map(c => (r[c] === null ? '' : String(r[c]))).join(',')),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = `export-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
  URL.revokeObjectURL(url)
}

// ── Component ────────────────────────────────────────────────────────────────

export function GenericDataTable({ data, timeCol, deviceCol, metrics }: Props) {
  const [search,       setSearch]       = useState('')
  const [deviceFilter, setDeviceFilter] = useState('all')
  const [alertFilter,  setAlertFilter]  = useState<AlertFilter>('all')
  const [sortCol,      setSortCol]      = useState(timeCol)
  const [sortDir,      setSortDir]      = useState<'asc' | 'desc'>('desc')

  const deviceIds = useMemo(
    () => [...new Set(data.map(r => String(r[deviceCol] ?? '')).filter(Boolean))].sort(),
    [data, deviceCol],
  )

  // Base filtered + sorted (no alertFilter applied yet — used for counts)
  const baseFiltered = useMemo(() => {
    let rows = data
    if (deviceFilter !== 'all') rows = rows.filter(r => String(r[deviceCol]) === deviceFilter)
    if (search) rows = rows.filter(r => String(r[deviceCol] ?? '').toLowerCase().includes(search.toLowerCase()))
    return [...rows].sort((a, b) => {
      const av = a[sortCol], bv = b[sortCol]
      if (av === null || av === undefined) return 1
      if (bv === null || bv === undefined) return -1
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [data, search, deviceFilter, deviceCol, sortCol, sortDir])

  // Counts before alertFilter
  const alertRowCount = useMemo(() => baseFiltered.filter(r => rowStatus(r, metrics) === 'alert').length, [baseFiltered, metrics])
  const warnRowCount  = useMemo(() => baseFiltered.filter(r => rowStatus(r, metrics) === 'warn').length,  [baseFiltered, metrics])

  // Final rows shown in table
  const filtered = useMemo(() => {
    if (alertFilter === 'alert') return baseFiltered.filter(r => rowStatus(r, metrics) === 'alert')
    if (alertFilter === 'warn')  return baseFiltered.filter(r => rowStatus(r, metrics) === 'warn')
    return baseFiltered
  }, [baseFiltered, alertFilter, metrics])

  function toggleSort(col: string) {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('desc') }
  }

  function SortIcon({ col }: { col: string }) {
    if (sortCol !== col) return <span className="ml-1 opacity-30">↕</span>
    return <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  const hasThresholds = metrics.some(m => m.alertAbove !== undefined || m.warnAbove !== undefined)

  return (
    <div className="space-y-3">

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search device ID…"
          className="flex-1 min-w-[180px] rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400"
        />
        <select
          value={deviceFilter}
          onChange={e => setDeviceFilter(e.target.value)}
          className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-400"
        >
          <option value="all">All devices</option>
          {deviceIds.map(id => <option key={id} value={id}>{id}</option>)}
        </select>
        <button
          onClick={() => downloadCsv(filtered, timeCol, deviceCol, metrics)}
          className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          Export CSV
        </button>
      </div>

      {/* ── Alert filter chips (only when thresholds are defined) ── */}
      {hasThresholds && (
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip
            label="All" count={baseFiltered.length}
            active={alertFilter === 'all'} onClick={() => setAlertFilter('all')}
          />
          {alertRowCount > 0 && (
            <FilterChip
              label="Alert" count={alertRowCount} variant="alert"
              active={alertFilter === 'alert'} onClick={() => setAlertFilter(f => f === 'alert' ? 'all' : 'alert')}
            />
          )}
          {warnRowCount > 0 && (
            <FilterChip
              label="Warning" count={warnRowCount} variant="warn"
              active={alertFilter === 'warn'} onClick={() => setAlertFilter(f => f === 'warn' ? 'all' : 'warn')}
            />
          )}
          <span className="text-xs text-zinc-400 ml-auto">{filtered.length} rows</span>
        </div>
      )}
      {!hasThresholds && (
        <div className="flex justify-end">
          <span className="text-xs text-zinc-400">{filtered.length} rows</span>
        </div>
      )}

      {/* ── Table ── */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
              {/* Status indicator column */}
              {hasThresholds && <th className="w-1 pl-2" />}
              <th
                onClick={() => toggleSort(deviceCol)}
                className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide whitespace-nowrap cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-100 select-none"
              >
                Device <SortIcon col={deviceCol} />
              </th>
              <th
                onClick={() => toggleSort(timeCol)}
                className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide whitespace-nowrap cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-100 select-none"
              >
                Time <SortIcon col={timeCol} />
              </th>
              {metrics.map(m => (
                <th
                  key={m.col}
                  onClick={() => toggleSort(m.col)}
                  className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide whitespace-nowrap cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-100 select-none"
                >
                  {m.label}{m.unit && <span className="ml-1 font-normal normal-case opacity-60">({m.unit})</span>}
                  <SortIcon col={m.col} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
            {filtered.slice(0, 500).map((row, i) => {
              const status = rowStatus(row, metrics)
              const rowBg  = status === 'alert'
                ? 'bg-rose-50/50 dark:bg-rose-950/10 hover:bg-rose-50 dark:hover:bg-rose-950/20'
                : status === 'warn'
                ? 'bg-amber-50/50 dark:bg-amber-950/10 hover:bg-amber-50 dark:hover:bg-amber-950/20'
                : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/40'
              const indicatorColor = status === 'alert' ? '#ef4444' : status === 'warn' ? '#f59e0b' : 'transparent'

              return (
                <tr
                  key={i}
                  className={`transition-colors ${rowBg}`}
                  style={hasThresholds && status !== 'ok' ? { boxShadow: `inset 3px 0 0 ${indicatorColor}` } : undefined}
                >
                  {/* Status dot column */}
                  {hasThresholds && (
                    <td className="pl-3 pr-1 py-2.5 w-1">
                      {status !== 'ok' && (
                        <span
                          className={`inline-block h-1.5 w-1.5 rounded-full ${status === 'alert' ? 'bg-rose-500' : 'bg-amber-400'}`}
                          title={status === 'alert' ? 'Alert threshold exceeded' : 'Warning threshold exceeded'}
                        />
                      )}
                    </td>
                  )}
                  <td className="px-4 py-2.5 font-mono text-xs text-zinc-600 dark:text-zinc-300 max-w-[160px] truncate">
                    {String(row[deviceCol] ?? '—')}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap font-mono">
                    {fmtCell(row[timeCol], 0)}
                  </td>
                  {metrics.map(m => {
                    const val = row[m.col]
                    if (isBatteryPct(m.col, m.unit) && typeof val === 'number') {
                      const color = val > 50 ? 'text-emerald-600 dark:text-emerald-400' : val > 20 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
                      return (
                        <td key={m.col} className="px-4 py-2.5">
                          <span className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold ${color}`}>
                            <BatteryIcon pct={val} />
                            {val.toFixed(m.decimals)}%
                          </span>
                        </td>
                      )
                    }
                    return (
                      <td key={m.col} className={`px-4 py-2.5 font-mono text-xs font-semibold tabular-nums ${metricColor(val, m)}`}>
                        {fmtCell(val, m.decimals)}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={2 + metrics.length + (hasThresholds ? 1 : 0)} className="px-4 py-12 text-center text-zinc-400 text-sm">
                  {alertFilter !== 'all'
                    ? `No ${alertFilter} readings in current view`
                    : 'No data matches your filter'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {filtered.length > 500 && (
          <p className="px-4 py-2 text-xs text-zinc-400 border-t border-zinc-100 dark:border-zinc-800">
            Showing first 500 of {filtered.length} rows — use Export CSV for all data
          </p>
        )}
      </div>
    </div>
  )
}

// ── Filter chip ───────────────────────────────────────────────────────────────
function FilterChip({
  label, count, variant, active, onClick,
}: {
  label: string; count: number; variant?: 'alert' | 'warn'
  active: boolean; onClick: () => void
}) {
  const base = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer select-none'
  if (active) {
    const style = variant === 'alert'
      ? 'bg-rose-600 border-rose-600 text-white'
      : variant === 'warn'
      ? 'bg-amber-500 border-amber-500 text-white'
      : 'bg-zinc-800 dark:bg-zinc-100 border-zinc-800 dark:border-zinc-100 text-white dark:text-zinc-900'
    return (
      <button onClick={onClick} className={`${base} ${style}`}>
        {variant && <span className="h-1.5 w-1.5 rounded-full bg-white/80" />}
        {label} · {count}
      </button>
    )
  }
  const style = variant === 'alert'
    ? 'border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50'
    : variant === 'warn'
    ? 'border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50'
    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800'
  return (
    <button onClick={onClick} className={`${base} ${style}`}>
      {variant === 'alert' && <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />}
      {variant === 'warn'  && <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />}
      {label} · {count}
    </button>
  )
}
