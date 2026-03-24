'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CATEGORIES } from '@/lib/category-registry'

type Crumb = { href: string; label: string }

function buildCrumbs(pathname: string): Crumb[] {
  if (pathname === '/') return [{ href: '/', label: 'Overview' }]
  if (pathname === '/gateways') return [{ href: '/', label: 'Overview' }, { href: '/gateways', label: 'Gateways' }]
  if (pathname === '/alerts')   return [{ href: '/', label: 'Overview' }, { href: '/alerts',   label: 'Alerts'   }]

  const deviceMatch = pathname.match(/^\/devices\/([^/]+)$/)
  if (deviceMatch) {
    const cat = CATEGORIES.find(c => c.key === deviceMatch[1])
    return [
      { href: '/',        label: 'Overview' },
      { href: '/devices/' + deviceMatch[1], label: cat?.label ?? deviceMatch[1] },
    ]
  }

  return [{ href: '/', label: 'Overview' }]
}

export function Breadcrumb() {
  const pathname = usePathname()
  const crumbs   = buildCrumbs(pathname)

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1
        return (
          <span key={crumb.href} className="flex items-center gap-1">
            {i > 0 && (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-zinc-300 dark:text-zinc-700 shrink-0">
                <path d="M4.5 2.5L7.5 6l-3 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
            {isLast ? (
              <span className="font-semibold text-zinc-700 dark:text-zinc-200 truncate max-w-[200px]">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors truncate max-w-[100px]">
                {crumb.label}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
