'use client'

import { useState } from 'react'
import { GatewayCard } from './gateway-card'
import { useVisibleGateways } from '@/lib/use-visible-gateways'
import type { GatewayInfo } from '@/lib/gateway-queries'

export function GatewayGrid({ gateways }: { gateways: GatewayInfo[] }) {
  const allIds = gateways.map(g => g.gateway_id)
  const { visibleIds, toggle, showAll, loaded } = useVisibleGateways(allIds)
  const [filterOpen, setFilterOpen] = useState(false)

  const visible = loaded ? gateways.filter(g => visibleIds.has(g.gateway_id)) : gateways
  const hiddenCount = allIds.length - visible.length

  return (
    <div className="space-y-3">
      {/* Filter toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Showing {visible.length} of {allIds.length} gateways
          </span>
          {hiddenCount > 0 && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
              {hiddenCount} hidden
            </span>
          )}
        </div>
        <button
          onClick={() => setFilterOpen(o => !o)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
            filterOpen
              ? 'border-zinc-800 dark:border-zinc-200 bg-zinc-800 dark:bg-zinc-100 text-white dark:text-zinc-900'
              : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
          }`}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M1 3h10M3 6h6M5 9h2"/>
          </svg>
          Filter
        </button>
      </div>

      {/* Filter panel */}
      {filterOpen && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wide">
              Select visible gateways
            </p>
            <div className="flex items-center gap-3">
              <button onClick={showAll} className="text-[10px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                Show all
              </button>
              <button
                onClick={() => setFilterOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="2" y1="2" x2="10" y2="10"/><line x1="10" y1="2" x2="2" y2="10"/>
                </svg>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1 max-h-64 overflow-y-auto">
            {gateways.map(gw => {
              const on = visibleIds.has(gw.gateway_id)
              const dotColor = gw.status === 'active' ? 'bg-emerald-500' : gw.status === 'idle' ? 'bg-amber-400' : 'bg-zinc-400'
              return (
                <label
                  key={gw.gateway_id}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(gw.gateway_id)}
                    className="rounded border-zinc-300 dark:border-zinc-600 focus:ring-zinc-400"
                  />
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColor}`} />
                  <span className={`font-mono text-xs truncate ${on ? 'text-zinc-700 dark:text-zinc-300' : 'text-zinc-400 dark:text-zinc-600'}`}>
                    {gw.gateway_id}
                  </span>
                  <span className="ml-auto text-[10px] text-zinc-400 tabular-nums shrink-0">
                    {gw.device_count}d
                  </span>
                </label>
              )
            })}
          </div>
        </div>
      )}

      {/* Gateway cards */}
      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center text-zinc-400 text-sm">
          No gateways visible — use Filter to show some.
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map(gw => <GatewayCard key={gw.gateway_id} gw={gw} />)}
        </div>
      )}
    </div>
  )
}
