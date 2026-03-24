'use client'

import { useEffect, useRef, useState } from 'react'
import type { MetricDef } from '@/lib/category-registry'

const DEVICE_PALETTE = [
  '#3b82f6', // blue
  '#f97316', // orange
  '#10b981', // emerald
  '#8b5cf6', // violet
  '#f43f5e', // rose
  '#06b6d4', // cyan
  '#eab308', // yellow
  '#84cc16', // lime
  '#ec4899', // pink
  '#14b8a6', // teal
]

const LINE_TYPES = ['solid', 'dashed', 'dotted'] as const

type Row = Record<string, unknown>

export type DeviceSeries = { deviceId: string; data: Row[] }

type Props = {
  deviceData: DeviceSeries[]
  timeCol: string
  metrics: MetricDef[]
}

function shortId(id: string) {
  return id.length > 14 ? '…' + id.slice(-12) : id
}

export function GenericChart({ deviceData, timeCol, metrics }: Props) {
  const chartRef = useRef<HTMLDivElement>(null)
  const echarts  = useRef<typeof import('echarts') | null>(null)
  const instance = useRef<ReturnType<typeof import('echarts')['init']> | null>(null)
  const [active, setActive] = useState<string[]>(() => metrics.slice(0, 3).map(m => m.col))

  useEffect(() => {
    import('echarts').then(ec => { echarts.current = ec })
  }, [])

  useEffect(() => {
    if (!chartRef.current || !echarts.current) return
    const ec = echarts.current

    if (!instance.current) {
      instance.current = ec.init(chartRef.current, undefined, { renderer: 'svg' })
    }
    const chart = instance.current

    const multiDevice = deviceData.length > 1
    const activeMetrics = metrics.filter(m => active.includes(m.col))

    const series = deviceData.flatMap((ds, di) => {
      const baseColor = DEVICE_PALETTE[di % DEVICE_PALETTE.length]
      return activeMetrics.map((m, mi) => ({
        name: multiDevice
          ? `${shortId(ds.deviceId)} · ${m.label}`
          : `${m.label}${m.unit ? ` (${m.unit})` : ''}`,
        type: 'line' as const,
        smooth: true,
        symbol: 'none',
        lineStyle: { color: baseColor, width: 2, type: LINE_TYPES[mi % LINE_TYPES.length] },
        itemStyle: { color: baseColor },
        // [timestamp_ms, value] pairs — ECharts time axis format
        data: ds.data
          .map(row => {
            const t = row[timeCol]
            const v = row[m.col]
            if (!t || v === null || v === undefined) return null
            const ts = t instanceof Date ? t.getTime() : new Date(String(t)).getTime()
            return isNaN(ts) ? null : [ts, Number(v)]
          })
          .filter((p): p is [number, number] => p !== null),
        ...(m.warnAbove !== undefined ? {
          markLine: {
            silent: true,
            lineStyle: { color: baseColor, opacity: 0.35, type: 'dashed' as const },
            data: [{ yAxis: m.warnAbove, name: 'Warning' }],
            label: { show: false },
          },
        } : {}),
      }))
    })

    const totalPoints = deviceData.reduce((s, ds) => s + ds.data.length, 0)

    chart.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          snap: false,           // follow cursor freely → all series report nearest value
          lineStyle: { color: '#94a3b8', width: 1 },
          crossStyle: { color: '#94a3b8', width: 1 },
        },
        backgroundColor: '#1e293b',
        borderColor: '#334155',
        textStyle: { color: '#e2e8f0', fontSize: 12 },
        confine: true,
        formatter: (params: unknown) => {
          const ps = Array.isArray(params)
            ? (params as { axisValue: number; seriesName: string; value: unknown; color: string }[])
            : []
          if (!ps.length) return ''

          // axisValue is the hovered timestamp in ms
          const ts = typeof ps[0].axisValue === 'number' ? ps[0].axisValue : Number(ps[0].axisValue)
          const sgt = new Date(ts + 8 * 3600_000)
          const timeStr = sgt.toISOString().replace('T', ' ').slice(0, 16) + ' SGT'

          const rows = ps.map(p => {
            // value is [timestamp_ms, y] for time axis
            const y = Array.isArray(p.value) ? p.value[1] : null
            const valStr = (y !== null && y !== undefined)
              ? (typeof y === 'number' ? y.toFixed(2) : String(y))
              : '—'
            return `<div style="display:flex;justify-content:space-between;gap:16px;margin:2px 0;white-space:nowrap">` +
              `<span><span style="display:inline-block;width:8px;height:2px;border-radius:1px;background:${p.color};margin-right:5px;vertical-align:middle"></span>` +
              `<span style="color:#cbd5e1">${p.seriesName}</span></span>` +
              `<strong style="color:#f1f5f9">${valStr}</strong></div>`
          }).join('')

          return `<div style="font-size:11px;min-width:180px">` +
            `<div style="color:#64748b;margin-bottom:5px;font-size:10px">${timeStr}</div>` +
            rows + `</div>`
        },
      },
      legend: { show: false },
      grid: { top: 16, right: 20, bottom: 48, left: 56 },
      xAxis: {
        type: 'time',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 11,
          formatter: (v: number) => {
            const sgt = new Date(v + 8 * 3600_000)
            return sgt.toISOString().slice(11, 16)
          },
          showMaxLabel: true,
        },
        splitLine: { show: false },
      },
      yAxis: {
        type: 'value',
        scale: true,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#94a3b8', fontSize: 11 },
        splitLine: { lineStyle: { color: '#e2e8f0', opacity: 0.08, type: 'dashed' } },
      },
      dataZoom: [
        { type: 'inside', start: 0, end: 100 },
        {
          type: 'slider', height: 20, bottom: 4,
          fillerColor: 'rgba(99,102,241,0.15)',
          borderColor: '#334155',
          handleStyle: { color: '#6366f1' },
          textStyle: { color: '#94a3b8', fontSize: 10 },
        },
      ],
      series,
    }, true)

    const ro = new ResizeObserver(() => chart.resize())
    ro.observe(chartRef.current!)
    return () => ro.disconnect()
  }, [deviceData, active, timeCol, metrics])

  function toggleMetric(col: string) {
    setActive(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    )
  }

  const totalPoints = deviceData.reduce((s, ds) => s + ds.data.length, 0)
  const multiDevice = deviceData.length > 1

  return (
    <div>
      {/* Metric toggle pills */}
      <div className="flex flex-wrap gap-2 mb-3">
        {metrics.map((m, i) => {
          // In multi-device mode: colour by metric index still, as device colour is on the line
          const color = multiDevice
            ? `hsl(${(i * 47 + 200) % 360},60%,55%)`
            : DEVICE_PALETTE[i % DEVICE_PALETTE.length]
          const on = active.includes(m.col)
          return (
            <button
              key={m.col}
              onClick={() => toggleMetric(m.col)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-all ${
                on
                  ? 'text-white border-transparent'
                  : 'bg-transparent border-zinc-200 dark:border-zinc-700 text-zinc-400'
              }`}
              style={on ? { backgroundColor: color, borderColor: color } : {}}
            >
              {m.label}
              {m.unit && <span className="opacity-70">{m.unit}</span>}
            </button>
          )
        })}
      </div>

      {/* Multi-device color legend */}
      {multiDevice && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 mb-3">
          {deviceData.map((ds, di) => (
            <span key={ds.deviceId} className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
              <span className="inline-block w-5 h-0.5 rounded shrink-0" style={{ backgroundColor: DEVICE_PALETTE[di % DEVICE_PALETTE.length] }} />
              {shortId(ds.deviceId)}
            </span>
          ))}
        </div>
      )}

      {/* Chart canvas */}
      <div ref={chartRef} style={{ height: 280 }} />

      {totalPoints === 0 && (
        <p className="text-center text-sm text-zinc-400 py-8">No history data for selected device(s)</p>
      )}
    </div>
  )
}
