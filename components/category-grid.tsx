'use client'

import Link from 'next/link'
import { useVisibleCategories } from '@/lib/use-visible-categories'
import type { DeviceCategoryInfo } from '@/lib/gateway-queries'
import { CATEGORIES } from '@/lib/category-registry'

const ALL_KEYS = CATEGORIES.map(c => c.key)

const STATUS_BADGE = {
  active:  'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  idle:    'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  offline: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700',
}
const STATUS_DOT   = { active: 'bg-emerald-500 animate-pulse', idle: 'bg-amber-400', offline: 'bg-zinc-400' }
const STATUS_LABEL = { active: 'Live', idle: 'Idle', offline: 'No data' }
const STATUS_ACCENT = {
  active:  'bg-emerald-500',
  idle:    'bg-amber-400',
  offline: 'bg-zinc-300 dark:bg-zinc-700',
}

// ── Per-category icons ──────────────────────────────────────────────────────
function AirIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>
    </svg>
  )
}
function BeakerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3h6M9 3v8L5 19a1 1 0 0 0 .93 1.36h12.14A1 1 0 0 0 19 19l-4-8V3"/>
      <line x1="5.5" y1="15" x2="18.5" y2="15"/>
    </svg>
  )
}
function WaveIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12c1.5-3 3-3 4.5 0s3 3 4.5 0 3-3 4.5 0 3 3 4.5 0"/>
    </svg>
  )
}
function ThermometerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
    </svg>
  )
}
function RadioIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/>
      <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/>
    </svg>
  )
}
function DropletIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
    </svg>
  )
}
function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  )
}
function ZapIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  )
}
function SensorIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
    </svg>
  )
}

const CATEGORY_ICONS: Record<string, { icon: React.ReactNode; bg: string; text: string }> = {
  iaq:          { icon: <AirIcon />,         bg: 'bg-sky-50 dark:bg-sky-950/50',      text: 'text-sky-500 dark:text-sky-400' },
  hcho:         { icon: <BeakerIcon />,       bg: 'bg-purple-50 dark:bg-purple-950/50', text: 'text-purple-500 dark:text-purple-400' },
  vibration:    { icon: <WaveIcon />,         bg: 'bg-orange-50 dark:bg-orange-950/50', text: 'text-orange-500 dark:text-orange-400' },
  xs770a:       { icon: <SensorIcon />,       bg: 'bg-zinc-100 dark:bg-zinc-800',      text: 'text-zinc-500 dark:text-zinc-400' },
  dragino_temp: { icon: <ThermometerIcon />,  bg: 'bg-rose-50 dark:bg-rose-950/50',    text: 'text-rose-500 dark:text-rose-400' },
  sensecap:     { icon: <RadioIcon />,        bg: 'bg-blue-50 dark:bg-blue-950/50',    text: 'text-blue-500 dark:text-blue-400' },
  flow:         { icon: <DropletIcon />,      bg: 'bg-cyan-50 dark:bg-cyan-950/50',    text: 'text-cyan-500 dark:text-cyan-400' },
  sleep:        { icon: <MoonIcon />,         bg: 'bg-indigo-50 dark:bg-indigo-950/50', text: 'text-indigo-500 dark:text-indigo-400' },
  esd:          { icon: <ZapIcon />,          bg: 'bg-yellow-50 dark:bg-yellow-950/50', text: 'text-yellow-600 dark:text-yellow-400' },
}

function fmtBig(n: number) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'k'
  return String(n)
}

export function CategoryGrid({ categories }: { categories: DeviceCategoryInfo[] }) {
  const { visibleKeys, loaded } = useVisibleCategories(ALL_KEYS)

  // While localStorage hasn't loaded yet, show all (avoids flash of empty grid)
  const visible = loaded
    ? categories.filter(c => visibleKeys.has(c.key))
    : categories

  if (visible.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-10 text-center text-zinc-400 text-sm">
        No categories visible — open Settings to show some.
      </div>
    )
  }

  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {visible.map(cat => {
        const iconMeta = CATEGORY_ICONS[cat.key]
        return (
          <Link key={cat.key} href={`/devices/${cat.key}`}>
            <div className="card card-hover relative rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-150 cursor-pointer overflow-hidden">
              {/* Top accent bar */}
              <div className={`absolute top-0 left-0 right-0 h-[3px] ${STATUS_ACCENT[cat.status]}`} />

              <div className="flex items-start justify-between mb-3 mt-1">
                {/* Icon + title */}
                <div className="flex items-center gap-2.5 min-w-0">
                  {iconMeta && (
                    <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${iconMeta.bg} ${iconMeta.text}`}>
                      {iconMeta.icon}
                    </div>
                  )}
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 leading-snug truncate">{cat.label}</p>
                </div>
                <span className={`shrink-0 ml-2 flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_BADGE[cat.status]}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[cat.status]}`} />
                  {STATUS_LABEL[cat.status]}
                </span>
              </div>

              <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-3 line-clamp-1">{cat.description}</p>

              <div className="flex items-end justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-500 font-medium mb-0.5">Devices</p>
                  <span className="text-2xl font-bold font-mono text-zinc-800 dark:text-zinc-200">{cat.device_count}</span>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-zinc-400 dark:text-zinc-500 font-medium mb-0.5">Records</p>
                  <span className="text-sm font-semibold font-mono text-zinc-500 dark:text-zinc-400">{fmtBig(cat.row_count)}</span>
                </div>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
