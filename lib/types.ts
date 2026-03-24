export type SensorData = {
  id: number
  received_at: Date | null
  device_id: string | null
  application_id: string | null
  dev_eui: string | null
  f_cnt: number | null
  f_port: number | null
  battery: number | null
  co2: number | null
  humidity: number | null
  light_level: number | null
  pir: string | null
  pressure: number | null
  temperature: number | null
  tvoc: number | null
  rssi: number | null
  snr: number | null
  frequency: bigint | null
}

// Latest reading per device (used for cards + table)
export type LatestSensorReading = SensorData & {
  status: 'normal' | 'warning' | 'alert' | 'offline'
}

// Threshold standards (ASHRAE / SS 554)
export const THRESHOLDS = {
  co2: { warning: 800, alert: 1000 },       // ppm
  temperature: { warning: 28, alert: 30 },   // °C
  humidity: { warning: 70, alert: 80 },      // % RH
  tvoc: { warning: 0.3, alert: 0.5 },        // mg/m³
} as const

export type MetricKey = 'temperature' | 'humidity' | 'co2' | 'tvoc' | 'battery'

export const METRIC_LABELS: Record<MetricKey, { label: string; unit: string }> = {
  temperature: { label: 'Temperature', unit: '°C' },
  humidity:    { label: 'Humidity',    unit: '% RH' },
  co2:         { label: 'CO₂',         unit: 'ppm' },
  tvoc:        { label: 'TVOC',        unit: 'mg/m³' },
  battery:     { label: 'Battery',     unit: '%' },
}

type ThresholdConfig = {
  co2:         { warning: number; alert: number }
  temperature: { warning: number; alert: number }
  humidity:    { warning: number; alert: number }
  tvoc:        { warning: number; alert: number }
}

export function getSensorStatus(
  row: SensorData,
  opts?: { thresholds?: ThresholdConfig; offlineMinutes?: number },
): 'normal' | 'warning' | 'alert' | 'offline' {
  const t = opts?.thresholds ?? THRESHOLDS
  const offlineMs = (opts?.offlineMinutes ?? 60) * 60 * 1000

  if (!row.received_at) return 'offline'
  const age = Date.now() - new Date(row.received_at).getTime()
  if (age > offlineMs) return 'offline'

  if (
    (row.co2 ?? 0) >= t.co2.alert ||
    (row.temperature ?? 0) >= t.temperature.alert
  ) return 'alert'

  if (
    (row.co2 ?? 0) >= t.co2.warning ||
    (row.temperature ?? 0) >= t.temperature.warning ||
    (row.humidity ?? 0) >= t.humidity.warning
  ) return 'warning'

  return 'normal'
}
