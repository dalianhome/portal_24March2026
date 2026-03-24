'use client'

import { useEffect, useRef, useState } from 'react'
import type { SensorData } from '@/lib/types'
import { useSettings } from './settings-context'

type Metric = 'temperature' | 'humidity' | 'co2' | 'tvoc'

const METRICS: { key: Metric; label: string; unit: string; color: string }[] = [
  { key: 'temperature', label: 'Temperature', unit: '°C',    color: '#f97316' },
  { key: 'humidity',    label: 'Humidity',    unit: '% RH',  color: '#3b82f6' },
  { key: 'co2',         label: 'CO₂',         unit: 'ppm',   color: '#8b5cf6' },
  { key: 'tvoc',        label: 'TVOC',        unit: 'mg/m³', color: '#10b981' },
]

type Props = {
  data: SensorData[]
  deviceId: string
}

export function SensorChart({ data, deviceId }: Props) {
  const { settings } = useSettings()
  const chartRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<Metric[]>(['temperature', 'humidity', 'co2'])
  const echarts = useRef<typeof import('echarts') | null>(null)
  const instance = useRef<ReturnType<typeof import('echarts')['init']> | null>(null)

  useEffect(() => {
    import('echarts').then(ec => { echarts.current = ec })
  }, [])

  useEffect(() => {
    if (!chartRef.current || !echarts.current || data.length === 0) return

    const ec = echarts.current
    if (!instance.current) {
      instance.current = ec.init(chartRef.current, undefined, { renderer: 'svg' })
    }

    const chart = instance.current
    const times = data.map(d => d.received_at ? new Date(d.received_at).toISOString() : '')

    const warnValues: Record<Metric, number> = {
      temperature: settings.thresholds.temperature.warning,
      humidity:    settings.thresholds.humidity.warning,
      co2:         settings.thresholds.co2.warning,
      tvoc:        settings.thresholds.tvoc.warning,
    }

    const series = METRICS.filter(m => active.includes(m.key)).map(m => ({
      name: `${m.label} (${m.unit})`,
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: { color: m.color, width: 2 },
      itemStyle: { color: m.color },
      data: data.map(d => d[m.key] ?? null),
      markLine: {
        silent: true,
        lineStyle: { color: m.color, opacity: 0.4, type: 'dashed' },
        data: [{ yAxis: warnValues[m.key], name: 'Warning' }],
        label: { show: false },
      },
    }))

    chart.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross', lineStyle: { color: '#94a3b8' } },
        backgroundColor: '#1e293b',
        borderColor: '#334155',
        textStyle: { color: '#e2e8f0', fontSize: 12 },
      },
      legend: { show: false },
      grid: { top: 16, right: 20, bottom: 48, left: 52 },
      xAxis: {
        type: 'category',
        data: times,
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: {
          color: '#94a3b8', fontSize: 11,
          formatter: (v: string) => {
            const sgt = new Date(new Date(v).getTime() + 8 * 60 * 60 * 1000)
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
        { type: 'slider', height: 20, bottom: 4, fillerColor: 'rgba(99,102,241,0.15)', borderColor: '#334155', handleStyle: { color: '#6366f1' }, textStyle: { color: '#94a3b8', fontSize: 10 } },
      ],
      series,
    }, true)

    const ro = new ResizeObserver(() => chart.resize())
    ro.observe(chartRef.current!)
    return () => ro.disconnect()
  }, [data, active, settings.thresholds])

  return (
    <div>
      {/* Metric toggles */}
      <div className="flex gap-2 flex-wrap mb-3">
        {METRICS.map(m => (
          <button
            key={m.key}
            onClick={() => setActive(prev =>
              prev.includes(m.key) ? prev.filter(k => k !== m.key) : [...prev, m.key]
            )}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-all ${
              active.includes(m.key)
                ? 'text-white border-transparent'
                : 'bg-transparent border-zinc-200 dark:border-zinc-700 text-zinc-400'
            }`}
            style={active.includes(m.key) ? { backgroundColor: m.color, borderColor: m.color } : {}}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div ref={chartRef} style={{ height: 280 }} />

      {data.length === 0 && (
        <p className="text-center text-sm text-zinc-400 py-8">No history data for this device</p>
      )}
    </div>
  )
}
