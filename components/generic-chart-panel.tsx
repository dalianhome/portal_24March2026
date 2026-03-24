'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { GenericChart, type DeviceSeries } from './generic-chart'
import type { MetricDef } from '@/lib/category-registry'

const DURATIONS = [
  { label: '1h',  value: 1 },
  { label: '6h',  value: 6 },
  { label: '12h', value: 12 },
  { label: '24h', value: 24 },
  { label: '3d',  value: 72 },
  { label: '7d',  value: 168 },
]

type ViewMode = 'overlay' | 'split'

type Props = {
  category: string
  devices: string[]
  defaultDevice: string
  metrics: MetricDef[]
  timeCol: string
}

// ── Icons ───────────────────────────────────────────────────────────────────
function OverlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M1 10 L5 5 L8 7 L13 2"/>
      <path d="M1 12 L4 9 L7 10.5 L13 6" opacity="0.45"/>
    </svg>
  )
}
function SplitIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="1" width="5.5" height="5.5" rx="1"/>
      <rect x="7.5" y="1" width="5.5" height="5.5" rx="1"/>
      <rect x="1" y="7.5" width="5.5" height="5.5" rx="1"/>
      <rect x="7.5" y="7.5" width="5.5" height="5.5" rx="1"/>
    </svg>
  )
}

// ── Multi-device checkbox dropdown ──────────────────────────────────────────
function DeviceMultiSelect({
  devices, selected, onChange,
}: {
  devices: string[]
  selected: Set<string>
  onChange: (next: Set<string>) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const label = selected.size === 0
    ? 'Select devices…'
    : selected.size === 1
    ? [...selected][0]
    : `${selected.size} devices selected`

  function toggle(id: string) {
    const next = new Set(selected)
    if (next.has(id)) {
      if (next.size === 1) return
      next.delete(id)
    } else {
      next.add(id)
    }
    onChange(next)
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 text-xs font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-400 max-w-[220px]"
      >
        <span className="truncate flex-1 text-left">{label}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}>
          <polyline points="1,3 5,7 9,3"/>
        </svg>
      </button>

      {open && (
        <div className="absolute z-40 top-full mt-1 left-0 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl shadow-xl overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wide font-semibold flex-1">
              {selected.size}/{devices.length} selected
            </span>
            <button onClick={() => onChange(new Set(devices))} className="text-[10px] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 font-medium">All</button>
            <span className="text-zinc-300 dark:text-zinc-600">·</span>
            <button onClick={() => onChange(new Set([devices[0]]))} className="text-[10px] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 font-medium">Reset</button>
          </div>
          <div className="max-h-56 overflow-y-auto">
            {devices.map(id => (
              <label key={id} className="flex items-center gap-2.5 px-3 py-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.has(id)}
                  onChange={() => toggle(id)}
                  className="rounded border-zinc-300 dark:border-zinc-600 text-zinc-800 focus:ring-zinc-400"
                />
                <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300 truncate">{id}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Single device card (used in split view) ─────────────────────────────────
function DeviceCard({ ds, timeCol, metrics, hours }: {
  ds: DeviceSeries
  timeCol: string
  metrics: MetricDef[]
  hours: number
}) {
  const latest = ds.data.length > 0 ? ds.data[ds.data.length - 1] : null
  const lastTs = latest ? new Date(String(latest[timeCol])).getTime() : null
  const ageMs  = lastTs ? Date.now() - lastTs : Infinity
  const status = ageMs < 3_600_000 ? 'active' : ageMs < 86_400_000 ? 'idle' : 'offline'
  const dotColor = status === 'active' ? 'bg-emerald-500 animate-pulse' : status === 'idle' ? 'bg-amber-400' : 'bg-zinc-400'

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 flex flex-col gap-2">
      {/* Card header */}
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full shrink-0 ${dotColor}`} />
        <span className="font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-300 truncate flex-1">{ds.deviceId}</span>
        <span className="text-[10px] text-zinc-400 shrink-0 tabular-nums">{ds.data.length} pts</span>
      </div>
      {/* Chart */}
      <GenericChart deviceData={[ds]} timeCol={timeCol} metrics={metrics} />
    </div>
  )
}

// ── Main panel ───────────────────────────────────────────────────────────────
export function GenericChartPanel({ category, devices, defaultDevice, metrics, timeCol }: Props) {
  const [selected, setSelected]   = useState<Set<string>>(() => new Set([defaultDevice]))
  const [hours, setHours]         = useState(24)
  const [viewMode, setViewMode]   = useState<ViewMode>('overlay')
  const [deviceData, setDeviceData] = useState<DeviceSeries[]>([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState<string | null>(null)

  const fetchData = useCallback(() => {
    if (selected.size === 0) { setDeviceData([]); setLoading(false); return }
    setLoading(true)
    setError(null)

    Promise.all(
      [...selected].map(deviceId =>
        fetch(`/api/device-history?category=${encodeURIComponent(category)}&deviceId=${encodeURIComponent(deviceId)}&hours=${hours}`)
          .then(r => r.json())
          .then(rows => ({ deviceId, data: Array.isArray(rows) ? rows : [] }) as DeviceSeries)
          .catch(() => ({ deviceId, data: [] }) as DeviceSeries)
      )
    ).then(results => {
      setDeviceData(results)
      setLoading(false)
    }).catch(e => {
      setError(String(e))
      setLoading(false)
    })
  }, [category, selected, hours])

  useEffect(() => { fetchData() }, [fetchData])

  const totalPoints = deviceData.reduce((s, ds) => s + ds.data.length, 0)
  const multiDevice = selected.size > 1

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">

      {/* ── Controls bar ── */}
      <div className="flex flex-wrap items-end gap-3 mb-4">
        {/* Device selector */}
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] uppercase tracking-wide text-zinc-400 font-medium">Devices</span>
          <DeviceMultiSelect devices={devices} selected={selected} onChange={setSelected} />
        </div>

        {/* Duration */}
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] uppercase tracking-wide text-zinc-400 font-medium">Duration</span>
          <div className="flex gap-1 flex-wrap">
            {DURATIONS.map(d => (
              <button
                key={d.value}
                onClick={() => setHours(d.value)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  hours === d.value
                    ? 'bg-zinc-800 dark:bg-zinc-100 text-white dark:text-zinc-900'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* View mode toggle — only meaningful with multiple devices */}
        {multiDevice && (
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] uppercase tracking-wide text-zinc-400 font-medium">View</span>
            <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden">
              {([
                { mode: 'overlay' as ViewMode, icon: <OverlayIcon />, title: 'Overlay' },
                { mode: 'split'   as ViewMode, icon: <SplitIcon />,   title: 'Split panels' },
              ] as const).map(({ mode, icon, title }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  title={title}
                  className={`flex items-center justify-center w-8 h-7 transition-colors ${
                    viewMode === mode
                      ? 'bg-zinc-800 dark:bg-zinc-100 text-white dark:text-zinc-900'
                      : 'bg-white dark:bg-zinc-900 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Status */}
        <div className="ml-auto flex items-center gap-2 self-end pb-0.5">
          {loading && <span className="text-xs text-zinc-400 animate-pulse">Loading…</span>}
          {!loading && !error && (
            <span className="text-xs text-zinc-400">
              {totalPoints} pts · {selected.size} device{selected.size !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* ── Chart body ── */}
      {error ? (
        <p className="text-center text-sm text-rose-500 py-8">{error}</p>
      ) : viewMode === 'overlay' || !multiDevice ? (
        /* Single overlaid chart */
        <GenericChart deviceData={deviceData} timeCol={timeCol} metrics={metrics} />
      ) : (
        /* Split: one card per device */
        <div className={`grid gap-4 ${
          deviceData.length === 2 ? 'grid-cols-1 lg:grid-cols-2' :
          deviceData.length >= 3 ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' :
          'grid-cols-1'
        }`}>
          {deviceData.map(ds => (
            <DeviceCard key={ds.deviceId} ds={ds} timeCol={timeCol} metrics={metrics} hours={hours} />
          ))}
        </div>
      )}
    </div>
  )
}
