'use client'

import { useState, useEffect } from 'react'

const STORAGE_KEY = 'portal-visible-gateways'

export function useVisibleGateways(allIds: string[]) {
  const [visibleIds, setVisibleIds] = useState<Set<string>>(new Set(allIds))
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed: string[] = JSON.parse(raw)
        setVisibleIds(new Set(parsed.filter(id => allIds.includes(id))))
      }
    } catch { /* */ }
    setLoaded(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function save(next: Set<string>) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...next])) } catch { /* */ }
  }

  function toggle(id: string) {
    setVisibleIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        if (next.size === 1) return prev  // keep at least one
        next.delete(id)
      } else {
        next.add(id)
      }
      save(next)
      return next
    })
  }

  function showAll() {
    const next = new Set(allIds)
    setVisibleIds(next)
    save(next)
  }

  return { visibleIds, toggle, showAll, loaded }
}
