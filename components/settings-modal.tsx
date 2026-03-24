'use client'

import { useState } from 'react'
import { useSettings } from './settings-context'
import { DEFAULT_SETTINGS, type Settings } from '@/lib/settings'

function NumInput({
  label, value, onChange, step = 1, unit,
}: {
  label: string; value: number; onChange: (v: number) => void; step?: number; unit: string
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-sm text-zinc-600 dark:text-zinc-400 min-w-0 flex-1">{label}</span>
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="w-20 text-right text-sm font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-zinc-400"
        />
        <span className="text-xs text-zinc-400 w-10">{unit}</span>
      </div>
    </div>
  )
}

function ThresholdGroup({
  label, warning, alert, onWarning, onAlert, step = 1, unit,
}: {
  label: string; warning: number; alert: number
  onWarning: (v: number) => void; onAlert: (v: number) => void
  step?: number; unit: string
}) {
  return (
    <div className="rounded-lg border border-zinc-100 dark:border-zinc-800 p-3 space-y-0.5">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-2">{label}</p>
      <NumInput label="Warning above" value={warning} onChange={onWarning} step={step} unit={unit} />
      <NumInput label="Alert above"   value={alert}   onChange={onAlert}   step={step} unit={unit} />
    </div>
  )
}

export function SettingsModal({ trigger }: { trigger?: React.ReactNode } = {}) {
  const { settings, updateSettings, resetSettings } = useSettings()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Settings>(settings)

  function openModal() {
    setDraft(settings)  // always start from current saved settings
    setOpen(true)
  }

  function save() {
    updateSettings(draft)
    setOpen(false)
  }

  function setThreshold(
    metric: keyof Settings['thresholds'],
    key: 'warning' | 'alert',
    value: number,
  ) {
    setDraft(d => ({
      ...d,
      thresholds: {
        ...d.thresholds,
        [metric]: { ...d.thresholds[metric], [key]: value },
      },
    }))
  }

  return (
    <>
      {/* Trigger button — custom or default gear icon */}
      {trigger !== undefined
        ? <span onClick={openModal} className="block w-full">{trigger}</span>
        : (
          <button
            onClick={openModal}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Settings"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        )
      }

      {/* Modal backdrop */}
      {open && (
        <div className="fixed inset-0 z-[200]">
          <div className="absolute inset-0" onClick={() => setOpen(false)} />

          {/* Panel — anchored top-right below the navbar */}
          <div className="absolute right-4 top-16 z-10 w-full max-w-sm flex flex-col bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800" style={{ maxHeight: 'calc(100vh - 80px)' }}>
            {/* Header */}
            <div className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Alert &amp; Threshold Settings</h2>
              <button onClick={() => setOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Body — scrolls independently */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              <ThresholdGroup
                label="Temperature"
                warning={draft.thresholds.temperature.warning}
                alert={draft.thresholds.temperature.alert}
                onWarning={v => setThreshold('temperature', 'warning', v)}
                onAlert={v => setThreshold('temperature', 'alert', v)}
                unit="°C"
              />
              <ThresholdGroup
                label="Humidity"
                warning={draft.thresholds.humidity.warning}
                alert={draft.thresholds.humidity.alert}
                onWarning={v => setThreshold('humidity', 'warning', v)}
                onAlert={v => setThreshold('humidity', 'alert', v)}
                unit="% RH"
              />
              <ThresholdGroup
                label="CO₂"
                warning={draft.thresholds.co2.warning}
                alert={draft.thresholds.co2.alert}
                onWarning={v => setThreshold('co2', 'warning', v)}
                onAlert={v => setThreshold('co2', 'alert', v)}
                unit="ppm"
              />
              <ThresholdGroup
                label="TVOC"
                warning={draft.thresholds.tvoc.warning}
                alert={draft.thresholds.tvoc.alert}
                onWarning={v => setThreshold('tvoc', 'warning', v)}
                onAlert={v => setThreshold('tvoc', 'alert', v)}
                step={0.1}
                unit="mg/m³"
              />

              {/* Offline timeout */}
              <div className="rounded-lg border border-zinc-100 dark:border-zinc-800 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-2">Offline Detection</p>
                <NumInput
                  label="Mark offline after"
                  value={draft.offlineMinutes}
                  onChange={v => setDraft(d => ({ ...d, offlineMinutes: v }))}
                  unit="min"
                />
              </div>
            </div>

            {/* Footer — always visible */}
            <div className="flex-shrink-0 flex items-center justify-between px-5 py-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
              <button
                onClick={() => { setDraft(DEFAULT_SETTINGS); resetSettings() }}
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
                  onClick={save}
                  className="px-3 py-1.5 text-xs rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
