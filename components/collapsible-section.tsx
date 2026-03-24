'use client'

import { useState } from 'react'

type Props = {
  title: string
  badge?: string | number
  defaultOpen?: boolean
  headerExtra?: React.ReactNode
  children: React.ReactNode
}

export function CollapsibleSection({ title, badge, defaultOpen = true, headerExtra, children }: Props) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section>
      <div className="flex items-center gap-3 mb-3">

        {/* Toggle + title + badge */}
        <button
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className="flex items-center gap-2 shrink-0 group"
        >
          <span className={`text-zinc-400 dark:text-zinc-500 transition-transform duration-200 ${open ? 'rotate-0' : '-rotate-90'}`}>
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <path d="M2 5l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <h2 className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.12em] group-hover:text-zinc-600 dark:group-hover:text-zinc-400 transition-colors">
            {title}
          </h2>
          {badge !== undefined && (
            <span className="text-[10px] font-bold tabular-nums bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 px-1.5 py-0.5 rounded-md leading-none">
              {badge}
            </span>
          )}
        </button>

        {/* Horizontal rule — fills remaining space */}
        <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800" />

        {/* Optional right-side extra (e.g. threshold editor button) */}
        {headerExtra && (
          <div className="shrink-0" onClick={e => e.stopPropagation()}>
            {headerExtra}
          </div>
        )}
      </div>

      {open && children}
    </section>
  )
}
