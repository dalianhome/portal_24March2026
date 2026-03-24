// app/(dashboard)/page.tsx
import { getGateways, getDeviceCategories } from '@/lib/gateway-queries'
import { CollapsibleSection } from '@/components/collapsible-section'
import { CategoryGrid } from '@/components/category-grid'
import { GatewayGrid } from '@/components/gateway-grid'

export default async function OverviewPage() {
  const [gateways, categories] = await Promise.all([
    getGateways(),
    getDeviceCategories(),
  ])

  const activeGateways = gateways.filter(g => g.status === 'active').length
  const totalDevices   = categories.reduce((s, c) => s + c.device_count, 0)
  const totalRecords   = categories.reduce((s, c) => s + c.row_count, 0)
  const activeTypes    = categories.filter(c => c.status === 'active').length

  return (
    <div className="space-y-6">

      {/* Portal stats */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">Portal Overview</h1>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Real-time sensor &amp; device summary</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Sensor Types"   value={`${activeTypes} / ${categories.length}`} color="text-zinc-900 dark:text-zinc-100" icon={<LayersIcon />}   iconBg="bg-violet-50 dark:bg-violet-950/50 text-violet-500 dark:text-violet-400" />
          <StatCard label="Total Devices"  value={totalDevices}                             color="text-zinc-900 dark:text-zinc-100" icon={<CpuIcon />}      iconBg="bg-blue-50 dark:bg-blue-950/50 text-blue-500 dark:text-blue-400" />
          <StatCard label="Active Gateways" value={`${activeGateways} / ${gateways.length}`} color="text-emerald-600 dark:text-emerald-400" icon={<WifiIcon />} iconBg="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400" />
          <StatCard label="Total Records"  value={fmtBig(totalRecords)}                    color="text-zinc-500"                    icon={<DatabaseIcon />} iconBg="bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500" />
        </div>
      </div>

      {/* Device types grid — filtered by user visibility prefs */}
      <CollapsibleSection title="Device Types" badge={categories.filter(c => c.device_count > 0).length}>
        <CategoryGrid categories={categories} />
      </CollapsibleSection>

      {/* Gateways */}
      <CollapsibleSection title="Gateways" badge={gateways.length} defaultOpen={false}>
        <GatewayGrid gateways={gateways} />
      </CollapsibleSection>
    </div>
  )
}

// ── Inline sub-components ──────────────────────────────────────────────────

function StatCard({ label, value, color, icon, iconBg }: {
  label: string; value: number | string; color: string
  icon?: React.ReactNode; iconBg?: string
}) {
  return (
    <div className="card rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3.5 flex items-center gap-3.5">
      {icon && (
        <div className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-0.5">{label}</p>
        <p className={`text-xl font-bold font-mono tabular-nums leading-none ${color}`}>{value}</p>
      </div>
    </div>
  )
}

function LayersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>
    </svg>
  )
}
function CpuIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>
      <line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/>
      <line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>
      <line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/>
      <line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>
    </svg>
  )
}
function WifiIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/>
      <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/>
    </svg>
  )
}
function DatabaseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
    </svg>
  )
}

function fmtBig(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'k'
  return String(n)
}
