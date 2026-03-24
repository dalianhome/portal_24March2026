import type { LatestSensorReading } from '@/lib/types'

export function StatsBar({ readings }: { readings: LatestSensorReading[] }) {
  const total   = readings.length
  const alert   = readings.filter(r => r.status === 'alert').length
  const warning = readings.filter(r => r.status === 'warning').length
  const offline = readings.filter(r => r.status === 'offline').length
  const normal  = readings.filter(r => r.status === 'normal').length

  const stats = [
    { label: 'Total devices', value: total,   color: 'text-zinc-900 dark:text-zinc-100' },
    { label: 'Normal',        value: normal,   color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Warning',       value: warning,  color: 'text-amber-600 dark:text-amber-400' },
    { label: 'Alert',         value: alert,    color: 'text-rose-600 dark:text-rose-400' },
    { label: 'Offline',       value: offline,  color: 'text-zinc-400' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {stats.map(s => (
        <div key={s.label} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">{s.label}</p>
          <p className={`text-2xl font-bold font-mono tabular-nums ${s.color}`}>{s.value}</p>
        </div>
      ))}
    </div>
  )
}
