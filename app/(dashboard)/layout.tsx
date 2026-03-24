// app/(dashboard)/layout.tsx
import { RefreshControl } from '@/components/auto-refresh'
import { PortalSettingsModal } from '@/components/portal-settings-modal'
import { Sidebar } from '@/components/sidebar'
import { Breadcrumb } from '@/components/breadcrumb'
import { getSidebarNavData, getPortalAlertCount } from '@/lib/gateway-queries'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [navCategories, alertCount] = await Promise.all([
    getSidebarNavData().catch(() => []),
    getPortalAlertCount().catch(() => 0),
  ])

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar navCategories={navCategories} alertCount={alertCount} />

      <div className="flex-1 min-w-0 flex flex-col">

        {/* ── Topbar ── */}
        <header className="sticky top-0 z-20 border-b border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md">
          <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-4">

            {/* Left — breadcrumb */}
            <div className="flex items-center gap-3 pl-8 md:pl-0 min-w-0">
              <Breadcrumb />
            </div>

            {/* Right — status + controls */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Live indicator */}
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">Live</span>
              </div>
              <RefreshControl />
              <span className="md:hidden"><PortalSettingsModal /></span>
            </div>

          </div>
        </header>

        {/* ── Main content with dot-grid background ── */}
        <main className="dot-bg flex-1 px-4 sm:px-6 py-6">
          {children}
        </main>

      </div>
    </div>
  )
}
