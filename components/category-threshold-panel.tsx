'use client'

import { useState } from 'react'
import type { MetricDef } from '@/lib/category-registry'
import type { ThresholdOverrides } from '@/lib/use-category-thresholds'

type Props = {
  metrics: MetricDef[]          // merged (defaults + saved overrides)
  defaultMetrics: MetricDef[]   // original defaults for "reset" comparison
  onSave: (overrides: ThresholdOverrides) => void
  onReset: () => void
}

type DraftThreshold = { warnAbove: string; alertAbove: string }
type Draft = Record<string, DraftThreshold>

function toStr(v: number | undefined): string {
  return v !== undefined ? String(v) : ''
}

export function CategoryThresholdPanel({ metrics, defaultMetrics, onSave, onReset }: Props) {
  const [open, setOpen] = useState(false)

  // Only show metrics that have or could have thresholds (at least one of warn/alert defined in defaults)
  const thresholdMetrics = defaultMetrics.filter(m => m.warnAbove !== undefined || m.alertAbove !== undefined)

  const [draft, setDraft] = useState<Draft>(() =>
    Object.fromEntries(
      metrics.map(m => [m.col, { warnAbove: toStr(m.warnAbove), alertAbove: toStr(m.alertAbove) }])
    )
  )

  function openPanel() {
    // Reset draft to current merged values
    setDraft(Object.fromEntries(
      metrics.map(m => [m.col, { warnAbove: toStr(m.warnAbove), alertAbove: toStr(m.alertAbove) }])
    ))
    setOpen(true)
  }

  function handleSave() {
    const overrides: ThresholdOverrides = {}
    for (const m of thresholdMetrics) {
      const d = draft[m.col]
      const def = defaultMetrics.find(dm => dm.col === m.col)
      overrides[m.col] = {
        warnAbove:  d?.warnAbove  !== '' ? Number(d?.warnAbove)  : undefined,
        alertAbove: d?.alertAbove !== '' ? Number(d?.alertAbove) : undefined,
      }
      // If identical to default, clear override
      if (
        overrides[m.col].warnAbove  === def?.warnAbove &&
        overrides[m.col].alertAbove === def?.alertAbove
      ) {
        delete overrides[m.col]
      }
    }
    onSave(overrides)
    setOpen(false)
  }

  function handleReset() {
    onReset()
    setDraft(Object.fromEntries(
      defaultMetrics.map(m => [m.col, { warnAbove: toStr(m.warnAbove), alertAbove: toStr(m.alertAbove) }])
    ))
    setOpen(false)
  }

  if (thresholdMetrics.length === 0) return null

  return (
    <div>
      <button
        onClick={openPanel}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
        </svg>
        Thresholds
      </button>

      {open && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center pt-20 px-4">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Alert Thresholds</h2>
                <p className="text-[11px] text-zinc-400 mt-0.5">Changes saved locally per device category</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-3 max-h-[60vh] overflow-y-auto">
              {thresholdMetrics.map(m => (
                <div key={m.col} className="rounded-xl border border-zinc-100 dark:border-zinc-800 p-4 space-y-2">
                  <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wide">
                    {m.label}
                    {m.unit && <span className="ml-1 font-normal normal-case opacity-60">({m.unit})</span>}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {m.warnAbove !== undefined && (
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase tracking-wide text-amber-600 dark:text-amber-400 font-semibold">Warning above</span>
                        <input
                          type="number"
                          value={draft[m.col]?.warnAbove ?? ''}
                          onChange={e => setDraft(d => ({ ...d, [m.col]: { ...d[m.col], warnAbove: e.target.value } }))}
                          className="text-sm font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-400"
                        />
                      </label>
                    )}
                    {m.alertAbove !== undefined && (
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase tracking-wide text-rose-600 dark:text-rose-400 font-semibold">Alert above</span>
                        <input
                          type="number"
                          value={draft[m.col]?.alertAbove ?? ''}
                          onChange={e => setDraft(d => ({ ...d, [m.col]: { ...d[m.col], alertAbove: e.target.value } }))}
                          className="text-sm font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose-400"
                        />
                      </label>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
              <button
                onClick={handleReset}
                className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                Reset to defaults
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => setOpen(false)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-3 py-1.5 text-xs rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
