'use client'

import { useState, useEffect } from 'react'

const STORAGE_KEY = 'portal-visible-categories'

export function useVisibleCategories(allKeys: string[]) {
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set(allKeys))
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed: string[] = JSON.parse(raw)
        // Only keep keys that still exist in allKeys
        setVisibleKeys(new Set(parsed.filter(k => allKeys.includes(k))))
      }
    } catch { /* */ }
    setLoaded(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function save(next: Set<string>) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...next])) } catch { /* */ }
  }

  function toggle(key: string) {
    setVisibleKeys(prev => {
      const next = new Set(prev)
      if (next.has(key)) {
        if (next.size === 1) return prev  // keep at least one visible
        next.delete(key)
      } else {
        next.add(key)
      }
      save(next)
      return next
    })
  }

  function showAll() {
    const next = new Set(allKeys)
    setVisibleKeys(next)
    save(next)
  }

  return { visibleKeys, toggle, showAll, loaded }
}
