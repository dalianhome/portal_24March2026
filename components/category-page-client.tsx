'use client'

import { useMemo, useState } from 'react'
import { useCategoryThresholds } from '@/lib/use-category-thresholds'
import { CategoryThresholdPanel } from './category-threshold-panel'
import { CollapsibleSection } from './collapsible-section'
import { GenericDeviceCard } from './generic-device-card'
import { GenericChartPanel } from './generic-chart-panel'
import { GenericDataTable } from './generic-data-table'
import type { MetricDef } from '@/lib/category-registry'
import type { DeviceRow } from '@/lib/device-pages'

type Row = Record<string, string | number | boolean | null>

type Props = {
  categoryKey: string
  defaultMetrics: MetricDef[]
  devices: DeviceRow[]
  recentRows: Row[]
  timeCol: string
  deviceCol: string
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center text-zinc-400 text-sm">
      {message}
    </div>
  )
}

export function CategoryPageClient({
  categoryKey,
  defaultMetrics,
  devices,
  recentRows,
  timeCol,
  deviceCol,
}: Props) {
  const { mergedMetrics, save, reset, loaded } = useCategoryThresholds(categoryKey, defaultMetrics)

  // Recompute alert/warn on device metrics using merged (possibly overridden) thresholds
  const recomputedDevices = useMemo(() => {
    if (!loaded) return devices  // use server-computed values until localStorage is read
    return devices.map(d => ({
      ...d,
      metrics: d.metrics.map(m => {
        const def = mergedMetrics.find(mm => mm.col === m.col)
        if (!def || m.value === null) return { ...m, alert: false, warn: false }
        const alert = def.alertAbove !== undefined && m.value >= def.alertAbove
        const warn  = def.warnAbove  !== undefined && m.value >= def.warnAbove && !alert
        return { ...m, alert, warn }
      }),
    }))
  }, [devices, mergedMetrics, loaded])

  const [statusFilter, setStatusFilter] = useState<'all' | 'alert' | 'warn'>('all')

  // Sort: alert devices first, then warn, then normal
  const sortedDevices = useMemo(() => [...recomputedDevices].sort((a, b) => {
    const score = (d: typeof a) => d.metrics.some(m => m.alert) ? 2 : d.metrics.some(m => m.warn) ? 1 : 0
    return score(b) - score(a)
  }), [recomputedDevices])

  // Filter by status tile selection
  const displayDevices = useMemo(() => {
    if (statusFilter === 'alert') return sortedDevices.filter(d => d.metrics.some(m => m.alert))
    if (statusFilter === 'warn')  return sortedDevices.filter(d => d.metrics.some(m => m.warn) && !d.metrics.some(m => m.alert))
    return sortedDevices
  }, [sortedDevices, statusFilter])

  const deviceIds = recomputedDevices.map(d => d.device_id)

  // Status counts
  const activeCount  = recomputedDevices.filter(d => d.status === 'active').length
  const idleCount    = recomputedDevices.filter(d => d.status === 'idle').length
  const offlineCount = recomputedDevices.filter(d => d.status === 'offline').length
  const alertCount   = recomputedDevices.filter(d => d.metrics.some(m => m.alert)).length
  const warnCount    = recomputedDevices.filter(d => d.metrics.some(m => m.warn) && !d.metrics.some(m => m.alert)).length

  // Metrics passed to client components (strip functions, ensure plain objects)
  const metricsForClient = mergedMetrics.map(m => ({
    col:        m.col,
    label:      m.label,
    unit:       m.unit,
    decimals:   m.decimals,
    warnAbove:  m.warnAbove,
    alertAbove: m.alertAbove,
  }))

  return (
    <div className="space-y-5">

      {/* ── Status strip ── */}
      <div className="flex flex-wrap gap-3">
        <StatusTile label="Active"  value={activeCount}  color="text-emerald-600 dark:text-emerald-400" />
        <StatusTile label="Idle"    value={idleCount}    color="text-amber-600 dark:text-amber-400" />
        <StatusTile label="Offline" value={offlineCount} color="text-zinc-500" />
        {(alertCount > 0 || warnCount > 0) && (
          <div className="w-px self-stretch bg-zinc-200 dark:bg-zinc-800 mx-1" />
        )}
        {alertCount > 0 && (
          <StatusTile
            label="Alert" value={alertCount} color="text-rose-600 dark:text-rose-400" dot="bg-rose-500"
            active={statusFilter === 'alert'} onClick={() => setStatusFilter(f => f === 'alert' ? 'all' : 'alert')}
          />
        )}
        {warnCount > 0 && (
          <StatusTile
            label="Warning" value={warnCount} color="text-amber-600 dark:text-amber-400" dot="bg-amber-400"
            active={statusFilter === 'warn'} onClick={() => setStatusFilter(f => f === 'warn' ? 'all' : 'warn')}
          />
        )}
        {statusFilter !== 'all' && (
          <button
            onClick={() => setStatusFilter('all')}
            className="self-center text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 underline underline-offset-2"
          >
            Clear filter
          </button>
        )}
      </div>

      {/* ── Devices grid ── */}
      <CollapsibleSection
        title={statusFilter !== 'all' ? `Devices — ${statusFilter === 'alert' ? 'Alert' : 'Warning'} only` : 'Devices'}
        badge={displayDevices.length}
        headerExtra={
          <CategoryThresholdPanel
            metrics={mergedMetrics}
            defaultMetrics={defaultMetrics}
            onSave={save}
            onReset={reset}
          />
        }
      >
        {displayDevices.length === 0 ? (
          <EmptyState message={statusFilter !== 'all' ? `No devices in ${statusFilter} state.` : 'No devices found for this category.'} />
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayDevices.map(d => (
              <GenericDeviceCard key={d.device_id} device={d} />
            ))}
          </div>
        )}
      </CollapsibleSection>

      {/* ── Trend chart ── */}
      {deviceIds.length > 0 && (
        <CollapsibleSection title="Trend">
          <GenericChartPanel
            category={categoryKey}
            devices={deviceIds}
            defaultDevice={deviceIds[0]}
            metrics={metricsForClient}
            timeCol={timeCol}
          />
        </CollapsibleSection>
      )}

      {/* ── Data readings table ── */}
      <CollapsibleSection title="Data Readings" badge={recentRows.length} defaultOpen={false}>
        <GenericDataTable
          data={recentRows}
          timeCol={timeCol}
          deviceCol={deviceCol}
          metrics={metricsForClient}
        />
      </CollapsibleSection>
    </div>
  )
}

function StatusTile({
  label, value, color, dot, active, onClick,
}: {
  label: string; value: number; color: string
  dot?: string; active?: boolean; onClick?: () => void
}) {
  const base = 'rounded-lg border px-4 py-2.5 text-center min-w-[72px] transition-colors'
  const style = onClick
    ? active
      ? `${base} border-zinc-800 dark:border-zinc-300 bg-zinc-900 dark:bg-zinc-100 cursor-pointer`
      : `${base} border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/60`
    : `${base} border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900`
  const labelColor = active ? 'text-zinc-400 dark:text-zinc-500' : 'text-zinc-400'
  const valueColor = active ? (color.includes('rose') ? color : color) : color

  return (
    <div className={style} onClick={onClick} role={onClick ? 'button' : undefined}>
      {dot && <span className={`inline-block h-1.5 w-1.5 rounded-full mb-1 ${dot}`} />}
      <p className={`text-[10px] uppercase tracking-wide ${labelColor}`}>{label}</p>
      <p className={`text-xl font-bold font-mono mt-0.5 ${valueColor}`}>{value}</p>
    </div>
  )
}
