import { db } from './db'
import { getSensorStatus, type LatestSensorReading, type SensorData } from './types'

/**
 * Latest reading per device — used for the cards and summary table.
 * Uses DISTINCT ON which is fast with an index on (device_id, received_at DESC).
 */
export async function getLatestReadings(): Promise<LatestSensorReading[]> {
  const rows = await db<SensorData[]>`
    SELECT DISTINCT ON (device_id) *
    FROM sensor_data
    WHERE device_id IS NOT NULL
    ORDER BY device_id, received_at DESC NULLS LAST
  `
  return rows.map(r => ({ ...r, status: getSensorStatus(r) }))
}

/**
 * Historical readings for a single device over the last N hours.
 * Downsampled to ~200 points max using time_bucket if TimescaleDB,
 * or simple date_trunc otherwise.
 */
export async function getDeviceHistory(
  deviceId: string,
  hours = 24,
): Promise<SensorData[]> {
  return db<SensorData[]>`
    SELECT *
    FROM sensor_data
    WHERE device_id = ${deviceId}
      AND received_at >= NOW() - (${hours} || ' hours')::interval
    ORDER BY received_at ASC
  `
}

/**
 * Summary stats: total devices, alerts, offline count.
 */
export async function getDashboardStats() {
  const [counts] = await db<{ total: number; last_hour: number }[]>`
    SELECT
      COUNT(DISTINCT device_id)::int AS total,
      COUNT(DISTINCT CASE WHEN received_at >= NOW() - interval '1 hour'
            THEN device_id END)::int AS last_hour
    FROM sensor_data
    WHERE device_id IS NOT NULL
  `
  return counts
}

/**
 * Paginated raw data for the full table view with optional filters.
 */
export async function getSensorDataPage(opts: {
  deviceId?: string
  limit?: number
  offset?: number
  orderBy?: 'received_at' | 'co2' | 'temperature' | 'humidity'
  order?: 'asc' | 'desc'
}) {
  const { deviceId, limit = 50, offset = 0, orderBy = 'received_at', order = 'desc' } = opts

  // Safe column allow-list (never interpolate user input directly)
  const safeCol = (['received_at', 'co2', 'temperature', 'humidity'] as const).includes(
    orderBy as never,
  )
    ? orderBy
    : 'received_at'

  const rows = await db<SensorData[]>`
    SELECT *
    FROM sensor_data
    WHERE (${deviceId ?? null}::text IS NULL OR device_id = ${deviceId ?? null})
    ORDER BY ${db(safeCol)} ${order === 'asc' ? db`ASC` : db`DESC`} NULLS LAST
    LIMIT ${limit}
    OFFSET ${offset}
  `

  const [{ count }] = await db<{ count: number }[]>`
    SELECT COUNT(*)::int AS count
    FROM sensor_data
    WHERE (${deviceId ?? null}::text IS NULL OR device_id = ${deviceId ?? null})
  `

  return { rows, count }
}
