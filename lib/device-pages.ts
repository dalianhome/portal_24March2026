// lib/device-pages.ts
import { db } from './db'
import type { CategoryConfig } from './category-registry'

export type DeviceRow = {
  device_id: string
  gateway_id: string | null
  last_seen: Date | null
  status: 'active' | 'idle' | 'offline'
  metrics: { col: string; label: string; value: number | null; unit: string; decimals: number; alert: boolean; warn: boolean }[]
}

export async function getLatestDeviceReadings(config: CategoryConfig): Promise<DeviceRow[]> {
  const rows = await db`
    SELECT DISTINCT ON (${db(config.deviceCol)}) *
    FROM ${db(config.table)}
    WHERE ${db(config.deviceCol)} IS NOT NULL
    ORDER BY ${db(config.deviceCol)}, ${db(config.timeCol)} DESC NULLS LAST
  `

  const now = Date.now()
  return rows.map(row => {
    const device_id  = String(row[config.deviceCol] ?? 'unknown')
    const gateway_id = row['gateway_id'] ? String(row['gateway_id']) : null
    const rawTime    = row[config.timeCol]
    const last_seen  = rawTime instanceof Date ? rawTime : (rawTime ? new Date(String(rawTime)) : null)
    const ageMs = last_seen ? now - last_seen.getTime() : Infinity
    const status: DeviceRow['status'] =
      ageMs < 3_600_000  ? 'active' :
      ageMs < 86_400_000 ? 'idle'   : 'offline'

    const metrics = config.metrics.map(m => {
      const raw = row[m.col]
      const value = (raw !== null && raw !== undefined && typeof raw !== 'boolean') ? Number(raw) : null
      const alert = m.alertAbove !== undefined && value !== null && value >= m.alertAbove
      const warn  = m.warnAbove  !== undefined && value !== null && value >= m.warnAbove && !alert
      return { col: m.col, label: m.label, value, unit: m.unit, decimals: m.decimals, alert, warn }
    })

    return { device_id, gateway_id, last_seen, status, metrics }
  })
}

type SafeRow = Record<string, string | number | boolean | null>

/** Recent N rows for the data-readings table (all devices, newest first). */
export async function getRecentReadings(config: CategoryConfig, limit = 300): Promise<SafeRow[]> {
  const rows = await db`
    SELECT *
    FROM ${db(config.table)}
    ORDER BY ${db(config.timeCol)} DESC NULLS LAST
    LIMIT ${limit}
  ` as Record<string, unknown>[]

  return rows.map(row =>
    Object.fromEntries(
      Object.entries(row).map(([k, v]) => [
        k,
        v instanceof Date    ? v.toISOString() :
        typeof v === 'bigint' ? Number(v) :
        v === undefined       ? null :
        v as string | number | boolean | null,
      ])
    )
  )
}
