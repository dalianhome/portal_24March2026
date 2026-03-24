import { getGateways } from '@/lib/gateway-queries'
import { GatewayGrid } from '@/components/gateway-grid'

export default async function GatewaysPage() {
  const gateways = await getGateways()

  // Count statuses in one pass
  const counts = gateways.reduce(
    (acc, g) => { acc[g.status]++; return acc },
    { active: 0, idle: 0, offline: 0 }
  )

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">Gateways</h1>
        <p className="text-sm text-zinc-500 mt-0.5">
          {gateways.length} gateways discovered · {counts.active} active
        </p>
      </div>

      {/* Status strip */}
      <div className="grid grid-cols-3 gap-3 max-w-sm">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-center">
          <p className="text-xs text-zinc-400 mb-0.5">Active</p>
          <p className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{counts.active}</p>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-center">
          <p className="text-xs text-zinc-400 mb-0.5">Idle</p>
          <p className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">{counts.idle}</p>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-center">
          <p className="text-xs text-zinc-400 mb-0.5">Offline</p>
          <p className="text-xl font-bold font-mono text-zinc-500">{counts.offline}</p>
        </div>
      </div>

      <GatewayGrid gateways={gateways} />
    </div>
  )
}
