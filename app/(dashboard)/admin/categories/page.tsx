'use client'

import { useState, useEffect, useCallback } from 'react'

// ── Types ────────────────────────────────────────────────────────────────────
type MetricDraft = {
  col: string; label: string; unit: string
  decimals: number; warnAbove: string; alertAbove: string
}
type Category = {
  key: string; label: string; shortLabel: string; description: string
  tableName: string; timeCol: string; deviceCol: string
  sortOrder: number; enabled: boolean
  metrics: { id: number; col: string; label: string; unit: string; decimals: number; warnAbove: number | null; alertAbove: number | null }[]
}
type DbColumn = { column_name: string; data_type: string }

const EMPTY_METRIC: MetricDraft = { col: '', label: '', unit: '', decimals: 1, warnAbove: '', alertAbove: '' }

// ── Main page ────────────────────────────────────────────────────────────────
export default function ManageCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading]       = useState(true)
  const [editing, setEditing]       = useState<Category | 'new' | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/admin/categories')
    setCategories(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { reload() }, [reload])

  async function toggleEnabled(cat: Category) {
    await fetch(`/api/admin/categories/${cat.key}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: !cat.enabled }),
    })
    reload()
  }

  async function deleteCategory(key: string) {
    if (!confirm(`Delete "${key}"? This cannot be undone.`)) return
    await fetch(`/api/admin/categories/${key}`, { method: 'DELETE' })
    reload()
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">Manage Categories</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Add or edit sensor tables shown in the portal. Changes take effect immediately.</p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="8" y1="2" x2="8" y2="14"/><line x1="2" y1="8" x2="14" y2="8"/></svg>
          Add Category
        </button>
      </div>

      {/* Category list */}
      {loading ? (
        <p className="text-sm text-zinc-400 animate-pulse">Loading…</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">Category</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">DB Table</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">Metrics</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">Enabled</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
              {categories.map(cat => (
                <tr key={cat.key} className={`transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/40 ${!cat.enabled ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-zinc-800 dark:text-zinc-200">{cat.label}</p>
                    <p className="text-xs text-zinc-400 font-mono">{cat.key}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500">{cat.tableName}</td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{cat.metrics.length} metric{cat.metrics.length !== 1 ? 's' : ''}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleEnabled(cat)}
                      className={`relative inline-flex h-5 w-9 rounded-full border-2 border-transparent transition-colors ${cat.enabled ? 'bg-zinc-800 dark:bg-zinc-200' : 'bg-zinc-200 dark:bg-zinc-700'}`}
                    >
                      <span className={`inline-block h-4 w-4 rounded-full bg-white dark:bg-zinc-900 shadow transition-transform ${cat.enabled ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setEditing(cat)}
                        className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteCategory(cat.key)}
                        className="text-xs px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-zinc-400">No categories yet. Add one above.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit form */}
      {editing !== null && (
        <CategoryForm
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload() }}
        />
      )}
    </div>
  )
}

// ── Add/Edit form ─────────────────────────────────────────────────────────────
function CategoryForm({
  initial, onClose, onSaved,
}: {
  initial: Category | null
  onClose: () => void
  onSaved: () => void
}) {
  const isNew = initial === null

  // Step: 'info' | 'columns' | 'metrics'
  const [step, setStep] = useState<'info' | 'columns' | 'metrics'>('info')

  // Basic info
  const [key,         setKey]         = useState(initial?.key ?? '')
  const [label,       setLabel]       = useState(initial?.label ?? '')
  const [shortLabel,  setShortLabel]  = useState(initial?.shortLabel ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [tableName,   setTableName]   = useState(initial?.tableName ?? '')

  // Column mapping
  const [timeCol,   setTimeCol]   = useState(initial?.timeCol   ?? '')
  const [deviceCol, setDeviceCol] = useState(initial?.deviceCol ?? '')

  // Metrics
  const [metrics, setMetrics] = useState<MetricDraft[]>(
    initial?.metrics.map(m => ({
      col:        m.col,
      label:      m.label,
      unit:       m.unit,
      decimals:   m.decimals,
      warnAbove:  m.warnAbove  != null ? String(m.warnAbove)  : '',
      alertAbove: m.alertAbove != null ? String(m.alertAbove) : '',
    })) ?? [{ ...EMPTY_METRIC }]
  )

  // DB introspection
  const [tables,  setTables]  = useState<string[]>([])
  const [columns, setColumns] = useState<DbColumn[]>([])
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState('')

  useEffect(() => {
    fetch('/api/admin/db-tables').then(r => r.json()).then(setTables)
  }, [])

  useEffect(() => {
    if (!tableName) { setColumns([]); return }
    fetch(`/api/admin/db-columns?table=${encodeURIComponent(tableName)}`).then(r => r.json()).then(setColumns)
  }, [tableName])

  function addMetric() { setMetrics(m => [...m, { ...EMPTY_METRIC }]) }
  function removeMetric(i: number) { setMetrics(m => m.filter((_, j) => j !== i)) }
  function updateMetric(i: number, field: keyof MetricDraft, value: string | number) {
    setMetrics(m => m.map((x, j) => j === i ? { ...x, [field]: value } : x))
  }

  async function save() {
    setSaving(true); setError('')
    const body = {
      key: key.trim().toLowerCase().replace(/\s+/g, '_'),
      label: label.trim(),
      shortLabel: shortLabel.trim() || label.trim(),
      description: description.trim(),
      tableName, timeCol, deviceCol,
      metrics: metrics.filter(m => m.col && m.label).map(m => ({
        col:        m.col,
        label:      m.label,
        unit:       m.unit,
        decimals:   Number(m.decimals),
        warnAbove:  m.warnAbove  !== '' ? Number(m.warnAbove)  : null,
        alertAbove: m.alertAbove !== '' ? Number(m.alertAbove) : null,
      })),
    }

    const url    = isNew ? '/api/admin/categories' : `/api/admin/categories/${initial!.key}`
    const method = isNew ? 'POST' : 'PUT'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

    if (res.ok) { onSaved() }
    else { const d = await res.json(); setError(d.error ?? 'Failed to save') }
    setSaving(false)
  }

  const colNames = columns.map(c => c.column_name)

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{isNew ? 'Add Category' : `Edit — ${initial!.label}`}</h2>
            <div className="flex items-center gap-2 mt-1.5">
              {(['info', 'columns', 'metrics'] as const).map((s, i) => (
                <button
                  key={s}
                  onClick={() => setStep(s)}
                  className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full transition-colors ${
                    step === s ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
                  }`}
                >
                  {i + 1}. {s === 'info' ? 'Basic Info' : s === 'columns' ? 'Columns' : 'Metrics'}
                </button>
              ))}
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">

          {/* ── Step 1: Basic Info ── */}
          {step === 'info' && (
            <div className="space-y-4">
              <Field label="DB Table" hint="Pick from your Supabase tables">
                <select value={tableName} onChange={e => setTableName(e.target.value)} className={selectCls}>
                  <option value="">Select a table…</option>
                  {tables.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Key (URL slug)" hint="e.g. iaq, vibration, my_sensor">
                  <input value={key} onChange={e => setKey(e.target.value)} placeholder="my_sensor" disabled={!isNew} className={inputCls} />
                </Field>
                <Field label="Short Label" hint="Shown in sidebar">
                  <input value={shortLabel} onChange={e => setShortLabel(e.target.value)} placeholder="MySensor" className={inputCls} />
                </Field>
              </div>
              <Field label="Display Name">
                <input value={label} onChange={e => setLabel(e.target.value)} placeholder="My Sensor Type" className={inputCls} />
              </Field>
              <Field label="Description" hint="Shown on the category page">
                <input value={description} onChange={e => setDescription(e.target.value)} placeholder="What this sensor measures" className={inputCls} />
              </Field>
              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setStep('columns')}
                  disabled={!tableName || !key || !label}
                  className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium disabled:opacity-40 hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors"
                >
                  Next: Column Mapping →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 2: Column Mapping ── */}
          {step === 'columns' && (
            <div className="space-y-4">
              <p className="text-xs text-zinc-500 bg-zinc-50 dark:bg-zinc-800/60 rounded-lg p-3">
                Columns from <span className="font-mono font-semibold">{tableName}</span>. Select which column is the timestamp and which identifies each device.
              </p>
              <Field label="Timestamp Column" hint="The column used for time-based queries">
                <select value={timeCol} onChange={e => setTimeCol(e.target.value)} className={selectCls}>
                  <option value="">Select column…</option>
                  {columns.filter(c => c.data_type.includes('timestamp') || c.data_type === 'text').map(c => (
                    <option key={c.column_name} value={c.column_name}>{c.column_name} ({c.data_type})</option>
                  ))}
                  {columns.filter(c => !c.data_type.includes('timestamp') && c.data_type !== 'text').map(c => (
                    <option key={c.column_name} value={c.column_name}>{c.column_name} ({c.data_type})</option>
                  ))}
                </select>
              </Field>
              <Field label="Device ID Column" hint="The column that uniquely identifies each sensor/device">
                <select value={deviceCol} onChange={e => setDeviceCol(e.target.value)} className={selectCls}>
                  <option value="">Select column…</option>
                  {colNames.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <div className="flex justify-between pt-2">
                <button onClick={() => setStep('info')} className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">← Back</button>
                <button
                  onClick={() => setStep('metrics')}
                  disabled={!timeCol || !deviceCol}
                  className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium disabled:opacity-40 hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors"
                >
                  Next: Add Metrics →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Metrics ── */}
          {step === 'metrics' && (
            <div className="space-y-3">
              <p className="text-xs text-zinc-500">Add the columns you want to display as metrics. At least one required.</p>
              {metrics.map((m, i) => (
                <div key={i} className="rounded-xl border border-zinc-100 dark:border-zinc-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">Metric {i + 1}</span>
                    {metrics.length > 1 && (
                      <button onClick={() => removeMetric(i)} className="text-xs text-rose-500 hover:text-rose-700">Remove</button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="DB Column">
                      <select value={m.col} onChange={e => updateMetric(i, 'col', e.target.value)} className={selectCls}>
                        <option value="">Pick column…</option>
                        {colNames.filter(c => c !== timeCol && c !== deviceCol).map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </Field>
                    <Field label="Display Label">
                      <input value={m.label} onChange={e => updateMetric(i, 'label', e.target.value)} placeholder="e.g. Temperature" className={inputCls} />
                    </Field>
                    <Field label="Unit">
                      <input value={m.unit} onChange={e => updateMetric(i, 'unit', e.target.value)} placeholder="e.g. °C, ppm, %" className={inputCls} />
                    </Field>
                    <Field label="Decimal Places">
                      <input type="number" min={0} max={6} value={m.decimals} onChange={e => updateMetric(i, 'decimals', Number(e.target.value))} className={inputCls} />
                    </Field>
                    <Field label="Warning above" hint="Optional">
                      <input type="number" value={m.warnAbove} onChange={e => updateMetric(i, 'warnAbove', e.target.value)} placeholder="e.g. 28" className={inputCls} />
                    </Field>
                    <Field label="Alert above" hint="Optional">
                      <input type="number" value={m.alertAbove} onChange={e => updateMetric(i, 'alertAbove', e.target.value)} placeholder="e.g. 35" className={inputCls} />
                    </Field>
                  </div>
                </div>
              ))}
              <button
                onClick={addMetric}
                className="w-full py-2 rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-700 text-sm text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
              >
                + Add another metric
              </button>
              {error && <p className="text-sm text-rose-500">{error}</p>}
              <div className="flex justify-between pt-2">
                <button onClick={() => setStep('columns')} className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">← Back</button>
                <button
                  onClick={save}
                  disabled={saving || metrics.filter(m => m.col && m.label).length === 0}
                  className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium disabled:opacity-40 hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors"
                >
                  {saving ? 'Saving…' : isNew ? 'Create Category' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Small helpers ─────────────────────────────────────────────────────────────
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline gap-2">
        <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wide">{label}</label>
        {hint && <span className="text-[10px] text-zinc-400">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

const inputCls = 'w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-400'
const selectCls = inputCls
