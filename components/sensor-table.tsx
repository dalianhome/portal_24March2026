'use client'

import { useState, useMemo } from 'react'
import { type LatestSensorReading } from '@/lib/types'

const COLS = [
  { key: 'device_id',   label: 'Device',      sortable: true  },
  { key: 'received_at', label: 'Last seen',    sortable: true  },
  { key: 'temperature', label: 'Temp (°C)',    sortable: true  },
  { key: 'humidity',    label: 'RH (%)',       sortable: true  },
  { key: 'co2',         label: 'CO₂ (ppm)',    sortable: true  },
  { key: 'tvoc',        label: 'TVOC',         sortable: true  },
  { key: 'battery',     label: 'Battery (%)',  sortable: true  },
  { key: 'rssi',        label: 'RSSI',         sortable: false },
  { key: 'status',      label: 'Status',       sortable: true  },
] as const

type ColKey = typeof COLS[number]['key']

const STATUS_BADGE: Record<string, string> = {
  normal:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  warning: 'bg-amber-100   text-amber-700   dark:bg-amber-900/40   dark:text-amber-400',
  alert:   'bg-rose-100    text-rose-700    dark:bg-rose-900/40    dark:text-rose-400',
  offline: 'bg-zinc-100    text-zinc-500    dark:bg-zinc-800       dark:text-zinc-400',
}

function fmt(v: unknown): string {
  if (v === null || v === undefined) return '—'
  if (v instanceof Date) return v.toLocaleString('en-SG', { hour12: false })
  if (typeof v === 'number') return v.toFixed(1)
  return String(v)
}

function downloadCsv(rows: LatestSensorReading[]) {
  const headers = ['device_id','dev_eui','received_at','temperature','humidity',
                   'co2','tvoc','battery','rssi','snr','pressure','light_level','pir','status']
  const lines = [
    headers.join(','),
    ...rows.map(r => headers.map(h => {
      const v = (r as Record<string, unknown>)[h]
      return v instanceof Date ? v.toISOString() : (v ?? '')
    }).join(','))
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sensor-export-${new Date().toISOString().slice(0,10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function SensorTable({ data }: { data: LatestSensorReading[] }) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<ColKey>('received_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filtered = useMemo(() => {
    let rows = data
    if (search)       rows = rows.filter(r => r.device_id?.toLowerCase().includes(search.toLowerCase()) || r.dev_eui?.toLowerCase().includes(search.toLowerCase()))
    if (statusFilter !== 'all') rows = rows.filter(r => r.status === statusFilter)
    return [...rows].sort((a, b) => {
      const av = (a as Record<string, unknown>)[sortKey]
      const bv = (b as Record<string, unknown>)[sortKey]
      if (av === null || av === undefined) return 1
      if (bv === null || bv === undefined) return -1
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [data, search, sortKey, sortDir, statusFilter])

  function toggleSort(key: ColKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const counts = useMemo(() => ({
    alert:   data.filter(r => r.status === 'alert').length,
    warning: data.filter(r => r.status === 'warning').length,
    offline: data.filter(r => r.status === 'offline').length,
  }), [data])

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search device ID or EUI…"
          className="flex-1 min-w-[200px] rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All status</option>
          <option value="normal">Normal</option>
          <option value="warning">Warning ({counts.warning})</option>
          <option value="alert">Alert ({counts.alert})</option>
          <option value="offline">Offline ({counts.offline})</option>
        </select>
        <button
          onClick={() => downloadCsv(filtered)}
          className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          Export CSV
        </button>
        <span className="text-sm text-zinc-400 ml-auto">{filtered.length} devices</span>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
              {COLS.map(col => (
                <th key={col.key}
                  onClick={() => col.sortable && toggleSort(col.key as ColKey)}
                  className={`px-4 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide whitespace-nowrap
                    ${col.sortable ? 'cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-100 select-none' : ''}`}
                >
                  {col.label}
                  {sortKey === col.key && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
            {filtered.map(row => (
              <tr key={row.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-zinc-600 dark:text-zinc-300 max-w-[140px] truncate">{row.device_id ?? '—'}</td>
                <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap font-mono">
                  {row.received_at ? new Date(row.received_at).toLocaleString('en-SG', { hour12: false }) : '—'}
                </td>
                <td className={`px-4 py-3 font-mono font-semibold tabular-nums ${(row.temperature ?? 0) >= 30 ? 'text-rose-600' : (row.temperature ?? 0) >= 28 ? 'text-amber-600' : 'text-zinc-700 dark:text-zinc-300'}`}>
                  {fmt(row.temperature)}
                </td>
                <td className={`px-4 py-3 font-mono font-semibold tabular-nums ${(row.humidity ?? 0) >= 80 ? 'text-rose-600' : (row.humidity ?? 0) >= 70 ? 'text-amber-600' : 'text-zinc-700 dark:text-zinc-300'}`}>
                  {fmt(row.humidity)}
                </td>
                <td className={`px-4 py-3 font-mono font-semibold tabular-nums ${(row.co2 ?? 0) >= 1000 ? 'text-rose-600' : (row.co2 ?? 0) >= 800 ? 'text-amber-600' : 'text-zinc-700 dark:text-zinc-300'}`}>
                  {fmt(row.co2)}
                </td>
                <td className="px-4 py-3 font-mono tabular-nums text-zinc-600 dark:text-zinc-400">{fmt(row.tvoc)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${(row.battery ?? 0) < 20 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.min(row.battery ?? 0, 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs text-zinc-500">{fmt(row.battery)}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">{fmt(row.rssi)}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_BADGE[row.status]}`}>
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="px-4 py-12 text-center text-zinc-400 text-sm">No devices match your filter</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
