'use client'

import { useEffect } from 'react'

export type Theme = 'light' | 'dark' | 'system'

export function applyTheme(theme: Theme) {
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', isDark)
}

export function saveTheme(theme: Theme) {
  try { localStorage.setItem('portal-theme', theme) } catch { /* */ }
}

export function loadTheme(): Theme {
  try {
    const v = localStorage.getItem('portal-theme')
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch { /* */ }
  return 'dark' // default
}

/** Mounts once and syncs theme + listens for system preference changes. */
export function ThemeProvider() {
  useEffect(() => {
    const theme = loadTheme()
    applyTheme(theme)

    // Re-apply when system preference changes (only relevant for 'system' mode)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      if (loadTheme() === 'system') applyTheme('system')
    }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return null
}
