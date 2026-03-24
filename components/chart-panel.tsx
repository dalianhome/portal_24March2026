'use client'

import { useEffect, useState } from 'react'
import { SensorChart } from './sensor-chart'
import type { SensorData } from '@/lib/types'

const DURATIONS = [
  { label: '1h',  value: 1 },
  { label: '6h',  value: 6 },
  { label: '12h', value: 12 },
  { label: '24h', value: 24 },
  { label: '48h', value: 48 },
  { label: '7d',  value: 168 },
]

type Props = {
  devices: string[]        // list of device_ids
  defaultDevice: string    // which device to show on load
}

export function ChartPanel({ devices, defaultDevice }: Props) {
  const [deviceId, setDeviceId] = useState(defaultDevice)
  const [hours, setHours]       = useState(24)
  const [data, setData]         = useState<SensorData[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/history?deviceId=${encodeURIComponent(deviceId)}&hours=${hours}`)
      .then(r => r.json())
      .then(rows => { setData(rows); setLoading(false) })
      .catch(() => setLoading(false))
  }, [deviceId, hours])

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        {/* Device selector */}
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] uppercase tracking-wide text-zinc-400 font-medium">Device</span>
          <select
            value={deviceId}
            onChange={e => setDeviceId(e.target.value)}
            className="text-xs font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-400"
          >
            {devices.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Duration selector */}
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] uppercase tracking-wide text-zinc-400 font-medium">Duration</span>
          <div className="flex gap-1">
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

        {loading && (
          <span className="ml-auto text-xs text-zinc-400 animate-pulse">Loading…</span>
        )}
      </div>

      {/* Chart */}
      <SensorChart data={data} deviceId={deviceId} />
    </div>
  )
}
