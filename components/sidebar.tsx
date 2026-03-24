'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { PortalSettingsModal } from './portal-settings-modal'
import { useVisibleCategories } from '@/lib/use-visible-categories'
import type { SidebarNavCategory } from '@/lib/gateway-queries'

// ── Icons ──────────────────────────────────────────────────────────────────
function HomeIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M2 6.5L8 2l6 4.5V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6.5Z"/>
      <path d="M6 15V9h4v6"/>
    </svg>
  )
}
function GatewayIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M8 9v5M6 14h4"/>
      <path d="M4.5 7.5a5 5 0 0 1 7 0"/>
      <path d="M2 5a8.5 8.5 0 0 1 12 0"/>
      <circle cx="8" cy="9" r="1" fill="currentColor" stroke="none"/>
    </svg>
  )
}
function AlertIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M8 1.5L14.5 13H1.5L8 1.5Z"/>
      <line x1="8" y1="6.5" x2="8" y2="9.5"/>
      <circle cx="8" cy="11.5" r="0.6" fill="currentColor" stroke="none"/>
    </svg>
  )
}
function DevicesIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <rect x="1" y="1" width="6" height="5" rx="1"/><rect x="9" y="1" width="6" height="5" rx="1"/>
      <rect x="1" y="9" width="6" height="5" rx="1"/>
      <path d="M12 9v5M9.5 11.5h5"/>
    </svg>
  )
}
function GearIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <circle cx="8" cy="8" r="2.2"/>
      <path d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.27 1.27M11.33 11.33l1.27 1.27M3.4 12.6l1.27-1.27M11.33 4.67l1.27-1.27"/>
    </svg>
  )
}
function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <polyline points="3,6 8,11 13,6"/>
    </svg>
  )
}
function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <polyline points="10,13 5,8 10,3"/>
    </svg>
  )
}
function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <polyline points="6,3 11,8 6,13"/>
    </svg>
  )
}
function MenuIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="w-full h-full">
      <line x1="2" y1="4" x2="14" y2="4"/><line x1="2" y1="8" x2="14" y2="8"/><line x1="2" y1="12" x2="14" y2="12"/>
    </svg>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────
const STATUS_DOT: Record<string, string> = {
  active:  'bg-emerald-500',
  idle:    'bg-amber-400',
  offline: 'bg-zinc-400',
}

function NavLink({
  href, icon, label, collapsed, active, badge, badgeColor,
}: {
  href: string
  icon: React.ReactNode
  label: string
  collapsed: boolean
  active?: boolean
  badge?: number
  badgeColor?: string
}) {
  const base = `relative flex items-center rounded-lg transition-all duration-150 ${collapsed ? 'justify-center p-2 w-full' : 'gap-3 px-3 py-2 w-full'}`
  const style = active
    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800/70'

  return (
    <Link href={href} title={collapsed ? label : undefined} className={`${base} ${style}`}>
      {/* Active indicator bar */}
      {active && !collapsed && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full bg-zinc-800 dark:bg-zinc-100" />
      )}
      <span className="w-4 h-4 shrink-0">{icon}</span>
      {!collapsed && (
        <>
          <span className="text-sm truncate flex-1">{label}</span>
          {badge !== undefined && badge > 0 && (
            <span className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${badgeColor ?? 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300'}`}>
              {badge}
            </span>
          )}
        </>
      )}
      {/* Collapsed badge dot */}
      {collapsed && badge !== undefined && badge > 0 && (
        <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-rose-500" />
      )}
    </Link>
  )
}

// ── Main sidebar ───────────────────────────────────────────────────────────
export function Sidebar({ navCategories, alertCount = 0 }: { navCategories: SidebarNavCategory[]; alertCount?: number }) {
  const [collapsed, setCollapsed]       = useState(false)
  const [devExpanded, setDevExpanded]   = useState(true)
  const [mobileOpen, setMobileOpen]     = useState(false)
  const [mounted, setMounted]           = useState(false)
  const pathname = usePathname()
  const allKeys = navCategories.map(c => c.key)
  const { visibleKeys, loaded: catLoaded } = useVisibleCategories(allKeys)
  const visibleCategories = catLoaded
    ? navCategories.filter(c => visibleKeys.has(c.key))
    : navCategories

  useEffect(() => {
    setMounted(true)
    const v = localStorage.getItem('sidebar-collapsed')
    if (v !== null) setCollapsed(v === 'true')
  }, [])

  // Auto-expand device types when on a device page
  useEffect(() => {
    if (pathname.startsWith('/devices/')) setDevExpanded(true)
  }, [pathname])

  function toggleCollapse() {
    setCollapsed(c => {
      localStorage.setItem('sidebar-collapsed', String(!c))
      return !c
    })
  }

  const inner = (isMobile = false) => {
    const c = !isMobile && collapsed
    return (
      <aside className={`
        flex flex-col bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800
        ${isMobile
          ? 'fixed inset-y-0 left-0 z-[120] w-64 shadow-2xl'
          : `sticky top-0 h-screen transition-all duration-200 ease-in-out overflow-hidden ${c ? 'w-14' : 'w-60'}`}
      `}>

        {/* Logo + collapse */}
        <div className={`flex h-14 shrink-0 items-center border-b border-zinc-200 dark:border-zinc-800 px-3 ${c ? 'justify-center' : 'justify-between'}`}>
          {(isMobile || !c) && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="shrink-0 w-6 h-6 rounded-md bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="white" className="dark:stroke-zinc-900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="8" cy="8" r="6.5"/>
                  <path d="M5 8h6M8 5v6"/>
                </svg>
              </div>
              <span className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">IoT Portal</span>
            </div>
          )}
          {c && (
            <div className="w-6 h-6 rounded-md bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="white" className="dark:stroke-zinc-900" strokeWidth="2" strokeLinecap="round">
                <circle cx="8" cy="8" r="6.5"/>
                <path d="M5 8h6M8 5v6"/>
              </svg>
            </div>
          )}
          {isMobile ? (
            <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="w-4 h-4">
                <line x1="3" y1="3" x2="13" y2="13"/><line x1="13" y1="3" x2="3" y2="13"/>
              </svg>
            </button>
          ) : (
            <button onClick={toggleCollapse} title={c ? 'Expand' : 'Collapse'} className="shrink-0 w-6 h-6 p-0.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              {c ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">

          {/* Section label */}
          {(isMobile || !c) && (
            <p className="px-2 mb-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-400 dark:text-zinc-600">Navigation</p>
          )}

          <NavLink href="/"         icon={<HomeIcon />}    label="Overview"  collapsed={c} active={pathname === '/'} />
          <NavLink href="/gateways" icon={<GatewayIcon />} label="Gateways"  collapsed={c} active={pathname === '/gateways'} />
          <NavLink
            href="/alerts"
            icon={<AlertIcon />}
            label="Alerts"
            collapsed={c}
            active={pathname === '/alerts'}
            badge={alertCount}
            badgeColor="bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
          />

          {/* Divider */}
          <div className="py-2.5"><div className="border-t border-zinc-100 dark:border-zinc-800/80" /></div>

          {/* Device Types section */}
          {c ? (
            // Collapsed: show devices icon + colored dots for each category
            <>
              <div className="flex justify-center py-1">
                <span className="w-4 h-4 text-zinc-400"><DevicesIcon /></span>
              </div>
              <div className="flex flex-col items-center gap-1.5 py-1">
                {visibleCategories.map(cat => (
                  <Link
                    key={cat.key}
                    href={`/devices/${cat.key}`}
                    title={`${cat.label} — ${cat.active_count}/${cat.device_count} online`}
                    className={`h-2 w-2 rounded-full transition-transform hover:scale-125 ${STATUS_DOT[cat.status]}`}
                  />
                ))}
              </div>
            </>
          ) : (
            // Expanded: full sub-nav with counts
            <>
              <button
                onClick={() => setDevExpanded(e => !e)}
                className="w-full flex items-center justify-between px-2 py-1 group"
              >
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-400 dark:text-zinc-600">
                  Device Types
                </p>
                <span className={`w-3 h-3 text-zinc-400 transition-transform duration-150 ${devExpanded ? '' : '-rotate-90'}`}>
                  <ChevronDownIcon />
                </span>
              </button>

              {devExpanded && visibleCategories.map(cat => {
                const isActive = pathname === `/devices/${cat.key}`
                return (
                  <Link
                    key={cat.key}
                    href={`/devices/${cat.key}`}
                    onClick={() => setMobileOpen(false)}
                    className={`relative w-full flex items-center gap-2.5 pl-3 pr-3 py-1.5 rounded-lg text-sm transition-all duration-150 ${
                      isActive
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800/70'
                    }`}
                  >
                    {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-zinc-800 dark:bg-zinc-100" />}
                    <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${STATUS_DOT[cat.status]}`} />
                    <span className="truncate flex-1">{cat.shortLabel}</span>
                    {cat.device_count > 0 && (
                      <span className="shrink-0 text-[10px] font-bold tabular-nums">
                        <span className="text-emerald-600 dark:text-emerald-400">{cat.active_count ?? 0}</span>
                        <span className="text-zinc-300 dark:text-zinc-700">/</span>
                        <span className="text-zinc-400 dark:text-zinc-600">{cat.device_count ?? 0}</span>
                      </span>
                    )}
                  </Link>
                )
              })}
            </>
          )}
        </nav>

        {/* Bottom: settings */}
        <div className="shrink-0 border-t border-zinc-200 dark:border-zinc-800 p-2">
          <PortalSettingsModal
            trigger={
              <button
                title={c ? 'Settings' : undefined}
                className={`w-full flex items-center rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors ${c ? 'justify-center p-2' : 'gap-3 px-3 py-2'}`}
              >
                <span className="w-4 h-4 shrink-0"><GearIcon /></span>
                {(isMobile || !c) && <span className="text-sm">Settings</span>}
              </button>
            }
          />
        </div>
      </aside>
    )
  }

  return (
    <>
      {mounted && <div className="hidden md:block">{inner(false)}</div>}
      {!mounted && <div className="hidden md:block w-14 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 sticky top-0 h-screen" />}

      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-3.5 left-4 z-[130] p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 shadow-sm"
        aria-label="Open menu"
      >
        <span className="w-4 h-4 block"><MenuIcon /></span>
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <>
          <div className="md:hidden fixed inset-0 z-[110] bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          {inner(true)}
        </>
      )}
    </>
  )
}
