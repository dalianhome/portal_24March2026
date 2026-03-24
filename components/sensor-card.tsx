'use client'

import { type LatestSensorReading, getSensorStatus } from '@/lib/types'
import { useSettings } from './settings-context'

const STATUS_STYLES = {
  normal:  { dot: 'bg-emerald-500', ring: 'ring-emerald-200 dark:ring-emerald-900', label: 'Normal',  text: 'text-emerald-600 dark:text-emerald-400' },
  warning: { dot: 'bg-amber-400',   ring: 'ring-amber-200  dark:ring-amber-900',   label: 'Warning', text: 'text-amber-600  dark:text-amber-400'  },
  alert:   { dot: 'bg-rose-500',    ring: 'ring-rose-200   dark:ring-rose-900',    label: 'Alert',   text: 'text-rose-600   dark:text-rose-400'   },
  offline: { dot: 'bg-zinc-400',    ring: 'ring-zinc-200   dark:ring-zinc-800',    label: 'Offline', text: 'text-zinc-500   dark:text-zinc-400'   },
}

function MetricRow({
  label, value, unit, warn, alert,
}: {
  label: string
  value: number | null
  unit: string
  warn?: number
  alert?: number
}) {
  const v = value ?? null
  const isAlert   = alert !== undefined && v !== null && v >= alert
  const isWarning = warn  !== undefined && v !== null && v >= warn && !isAlert
  const color = isAlert ? 'text-rose-600 dark:text-rose-400'
               : isWarning ? 'text-amber-600 dark:text-amber-400'
               : 'text-zinc-900 dark:text-zinc-100'

  return (
    <div className="flex items-baseline justify-between py-1">
      <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium tracking-wide uppercase">
        {label}
      </span>
      <span className={`font-mono text-sm font-semibold tabular-nums ${color}`}>
        {v !== null ? `${v.toFixed(1)} ${unit}` : '—'}
      </span>
    </div>
  )
}

export function SensorCard({ sensor }: { sensor: LatestSensorReading }) {
  const { settings } = useSettings()

  // Re-compute status client-side using user-configured thresholds
  const status = getSensorStatus(sensor, {
    thresholds: settings.thresholds,
    offlineMinutes: settings.offlineMinutes,
  })
  const s = STATUS_STYLES[status]

  const ts = sensor.received_at
    ? (() => {
        // received_at may be a Date object or a string — get UTC ms either way
        const utcMs = sensor.received_at instanceof Date
          ? sensor.received_at.getTime()
          : new Date(String(sensor.received_at).replace(' ', 'T') + 'Z').getTime()
        if (isNaN(utcMs)) return null
        const sgt = new Date(utcMs + 8 * 60 * 60 * 1000)
        return sgt.toISOString().slice(0, 16).replace('T', ' ')
      })()
    : null

  return (
    <div className={`
      relative rounded-xl border bg-white dark:bg-zinc-900 p-4
      ring-1 ${s.ring}
      transition-shadow hover:shadow-md
    `}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-mono truncate">
            {sensor.dev_eui ?? sensor.device_id}
          </p>
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate mt-0.5">
            {sensor.device_id ?? 'Unknown device'}
          </p>
        </div>
        <span className={`ml-2 flex items-center gap-1.5 text-xs font-medium ${s.text} shrink-0`}>
          <span className={`inline-block h-2 w-2 rounded-full ${s.dot}`} />
          {s.label}
        </span>
      </div>

      {/* Metrics */}
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
        <MetricRow label="Temp"     value={sensor.temperature} unit="°C"    warn={settings.thresholds.temperature.warning} alert={settings.thresholds.temperature.alert} />
        <MetricRow label="Humidity" value={sensor.humidity}    unit="% RH"  warn={settings.thresholds.humidity.warning}    alert={settings.thresholds.humidity.alert} />
        <MetricRow label="CO₂"      value={sensor.co2}         unit="ppm"   warn={settings.thresholds.co2.warning}         alert={settings.thresholds.co2.alert} />
        <MetricRow label="TVOC"     value={sensor.tvoc}        unit="mg/m³" warn={settings.thresholds.tvoc.warning}        alert={settings.thresholds.tvoc.alert} />
        <MetricRow label="Battery"  value={sensor.battery}     unit="%" />
      </div>

      {/* Footer */}
      {ts && (
        <p className="mt-3 text-right text-xs text-zinc-400 dark:text-zinc-600 font-mono">
          last seen {ts}
        </p>
      )}
    </div>
  )
}
