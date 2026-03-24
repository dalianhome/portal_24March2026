'use client'

import { useState, useEffect, useMemo } from 'react'
import type { MetricDef } from './category-registry'

export type MetricOverride = { warnAbove?: number | null; alertAbove?: number | null }
export type ThresholdOverrides = Record<string, MetricOverride>

export function useCategoryThresholds(categoryKey: string, defaultMetrics: MetricDef[]) {
  const storageKey = `thresholds-${categoryKey}`
  const [overrides, setOverrides] = useState<ThresholdOverrides>({})
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) setOverrides(JSON.parse(raw))
    } catch { /* */ }
    setLoaded(true)
  }, [storageKey])

  function save(next: ThresholdOverrides) {
    setOverrides(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* */ }
  }

  function reset() {
    setOverrides({})
    try { localStorage.removeItem(storageKey) } catch { /* */ }
  }

  /** defaultMetrics merged with any localStorage overrides */
  const mergedMetrics: MetricDef[] = useMemo(() =>
    defaultMetrics.map(m => {
      const ov = overrides[m.col]
      if (!ov) return m
      return {
        ...m,
        warnAbove:  ov.warnAbove  !== null && ov.warnAbove  !== undefined ? ov.warnAbove  : m.warnAbove,
        alertAbove: ov.alertAbove !== null && ov.alertAbove !== undefined ? ov.alertAbove : m.alertAbove,
      }
    }),
    [defaultMetrics, overrides]
  )

  return { overrides, mergedMetrics, save, reset, loaded }
}
