import { db } from './db'

// ── Types ──────────────────────────────────────────────────────────────────
export type GatewayInfo = {
  gateway_id: string
  last_seen: Date | null
  device_count: number
  latitude: number | null
  longitude: number | null
  status: 'active' | 'idle' | 'offline'
}

export type DeviceCategoryInfo = {
  key: string
  label: string
  description: string
  device_count: number
  row_count: number
  last_seen: Date | null
  status: 'active' | 'idle' | 'offline'
}

export type SidebarNavCategory = {
  key: string
  label: string
  shortLabel: string
  active_count: number
  device_count: number
  status: 'active' | 'idle' | 'offline'
}

// ── Gateway query ──────────────────────────────────────────────────────────
export async function getGateways(): Promise<GatewayInfo[]> {
  const rows = await db<{
    gateway_id: string
    last_seen: Date | null
    device_count: number
    latitude: number | null
    longitude: number | null
  }[]>`
    WITH gw_activity AS (
      SELECT gateway_id, received_at      AS ts, device_id::text
        FROM hcho_sensor_data   WHERE gateway_id IS NOT NULL
      UNION ALL
      SELECT gateway_id, received_at,           device_id::text
        FROM dragino_temp_03    WHERE gateway_id IS NOT NULL
      UNION ALL
      SELECT gateway_id, local_time  AS ts,     device_id::text
        FROM sensecap_s2101_payload WHERE gateway_id IS NOT NULL
      UNION ALL
      SELECT gateway_id, time            AS ts, device_id
        FROM xs770a_data        WHERE gateway_id IS NOT NULL
      UNION ALL
      SELECT gateway_id::text, timestamp AS ts, device_id::text
        FROM flow_meter_readings WHERE gateway_id IS NOT NULL
    ),
    gw_stats AS (
      SELECT
        gateway_id,
        MAX(ts)                        AS last_seen,
        COUNT(DISTINCT device_id)::int AS device_count
      FROM gw_activity
      GROUP BY gateway_id
    )
    SELECT
      g.gateway_id,
      g.last_seen,
      g.device_count,
      gl.latitude,
      gl.longitude
    FROM gw_stats g
    LEFT JOIN gateway_locations gl ON gl.gateway_id = g.gateway_id
    ORDER BY g.last_seen DESC NULLS LAST
  `

  const now = Date.now()
  return rows.map(r => ({ ...r, status: gatewayStatus(r.last_seen, now) }))
}

function gatewayStatus(last_seen: Date | null, now: number): GatewayInfo['status'] {
  if (!last_seen) return 'offline'
  const age = now - new Date(last_seen).getTime()
  if (age < 5 * 60_000)  return 'active'
  if (age < 60 * 60_000) return 'idle'
  return 'offline'
}

function categoryStatus(last_seen: Date | null, now: number): DeviceCategoryInfo['status'] {
  if (!last_seen) return 'offline'
  const age = now - new Date(last_seen).getTime()
  if (age < 60 * 60_000)      return 'active'
  if (age < 24 * 60 * 60_000) return 'idle'
  return 'offline'
}

// ── Device category stats (for overview page) ──────────────────────────────
const CATEGORY_DEFS = [
  { key: 'iaq',          label: 'IAQ / Air Quality',      description: 'CO₂ · temperature · humidity · TVOC', table: 'sensor_data',            timeCol: 'received_at', deviceCol: 'device_id' },
  { key: 'hcho',         label: 'HCHO / Formaldehyde',    description: 'Formaldehyde concentration (ppm)',    table: 'hcho_sensor_data',       timeCol: 'received_at', deviceCol: 'device_id' },
  { key: 'vibration',    label: 'Vibration Sensors',      description: 'Acceleration · RMS · temperature',   table: 'vibration_sensor_data',  timeCol: 'time',        deviceCol: 'device_id' },
  { key: 'xs770a',       label: 'XS770A Vibration',       description: 'Velocity · acceleration · temp',     table: 'xs770a_data',            timeCol: 'time',        deviceCol: 'device_id' },
  { key: 'dragino_temp', label: 'Dragino Temp / Humidity',description: 'SHT temperature & humidity sensors', table: 'dragino_temp_03',        timeCol: 'received_at', deviceCol: 'device_id' },
  { key: 'sensecap',     label: 'SenseCAP Sensors',       description: 'Temperature & relative humidity',    table: 'sensecap_s2101_payload', timeCol: 'local_time',  deviceCol: 'device_id' },
  { key: 'flow',         label: 'Flow Meters',            description: 'Water flow rate, velocity & accum.', table: 'flow_meter_readings',    timeCol: 'timestamp',   deviceCol: 'device_id' },
  { key: 'sleep',        label: 'Sleep Monitors',         description: 'Heart rate · breathing · presence',  table: 'sleep_monitor_vitals',   timeCol: 'received_at', deviceCol: 'device_id' },
  { key: 'esd',          label: 'ESD Monitors',           description: 'Electrostatic discharge & resistance',table: 'esd_monitoring',        timeCol: 'created_at',  deviceCol: 'device_id' },
] as const

export async function getDeviceCategories(): Promise<DeviceCategoryInfo[]> {
  const now = Date.now()
  return Promise.all(
    CATEGORY_DEFS.map(async def => {
      try {
        const [row] = await db<{ device_count: number; row_count: number; last_seen: Date | null }[]>`
          SELECT
            COUNT(DISTINCT ${db(def.deviceCol)})::int AS device_count,
            COUNT(*)::int                             AS row_count,
            MAX(${db(def.timeCol)})                   AS last_seen
          FROM ${db(def.table)}
        `
        return { key: def.key, label: def.label, description: def.description, device_count: row.device_count, row_count: row.row_count, last_seen: row.last_seen, status: categoryStatus(row.last_seen, now) }
      } catch {
        return { key: def.key, label: def.label, description: def.description, device_count: 0, row_count: 0, last_seen: null, status: 'offline' as const }
      }
    })
  )
}

// ── Sidebar nav data ───────────────────────────────────────────────────────
export async function getSidebarNavData(): Promise<SidebarNavCategory[]> {
  const { CATEGORIES } = await import('./category-registry')
  const now = Date.now()

  return Promise.all(
    CATEGORIES.map(async def => {
      try {
        const [row] = await db<{ device_count: number; active_count: number; last_seen: Date | null }[]>`
          SELECT
            COUNT(*)::int                                                                  AS device_count,
            SUM(CASE WHEN last_ts >= NOW() - INTERVAL '1 hour' THEN 1 ELSE 0 END)::int   AS active_count,
            MAX(last_ts)                                                                   AS last_seen
          FROM (
            SELECT DISTINCT ON (${db(def.deviceCol)})
              ${db(def.timeCol)} AS last_ts
            FROM ${db(def.table)}
            ORDER BY ${db(def.deviceCol)}, ${db(def.timeCol)} DESC NULLS LAST
          ) latest
        `
        return { key: def.key, label: def.label, shortLabel: def.shortLabel, active_count: Number(row.active_count ?? 0), device_count: Number(row.device_count ?? 0), status: categoryStatus(row.last_seen, now) }
      } catch {
        return { key: def.key, label: def.label, shortLabel: def.shortLabel, active_count: 0, device_count: 0, status: 'offline' as const }
      }
    })
  )
}

// ── Portal alert count ─────────────────────────────────────────────────────
export async function getPortalAlertCount(): Promise<number> {
  try {
    const [iaqRows, hchoRows] = await Promise.all([
      db<{ cnt: number }[]>`
        SELECT COUNT(DISTINCT device_id)::int AS cnt
        FROM sensor_data
        WHERE received_at >= NOW() - INTERVAL '2 hours'
          AND (co2 >= 1000 OR temperature >= 30 OR humidity >= 80 OR tvoc >= 0.5)
      `,
      db<{ cnt: number }[]>`
        SELECT COUNT(DISTINCT device_id)::int AS cnt
        FROM hcho_sensor_data
        WHERE received_at >= NOW() - INTERVAL '2 hours'
          AND hcho_ppm >= 0.1
      `,
    ])
    return (iaqRows[0]?.cnt ?? 0) + (hchoRows[0]?.cnt ?? 0)
  } catch {
    return 0
  }
}
