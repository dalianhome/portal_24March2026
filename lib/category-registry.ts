// lib/category-registry.ts

export type MetricDef = {
  col: string
  label: string
  unit: string
  decimals: number
  alertAbove?: number
  warnAbove?: number
}

export type CategoryConfig = {
  key: string
  label: string
  shortLabel: string
  description: string
  table: string
  timeCol: string
  deviceCol: string
  metrics: MetricDef[]
}

export const CATEGORIES: CategoryConfig[] = [
  {
    key: 'iaq',
    label: 'IAQ / Air Quality',
    shortLabel: 'IAQ',
    description: 'CO₂, temperature, humidity & TVOC monitoring',
    table: 'sensor_data',
    timeCol: 'received_at',
    deviceCol: 'device_id',
    metrics: [
      { col: 'co2',         label: 'CO₂',      unit: 'ppm',   decimals: 0, warnAbove: 800,  alertAbove: 1000 },
      { col: 'temperature', label: 'Temp',      unit: '°C',    decimals: 1, warnAbove: 28,   alertAbove: 30 },
      { col: 'humidity',    label: 'Humidity',  unit: '% RH',  decimals: 1, warnAbove: 70,   alertAbove: 80 },
      { col: 'tvoc',        label: 'TVOC',      unit: 'mg/m³', decimals: 2, warnAbove: 0.3,  alertAbove: 0.5 },
      { col: 'battery',     label: 'Battery',   unit: '%',     decimals: 0 },
    ],
  },
  {
    key: 'hcho',
    label: 'HCHO / Formaldehyde',
    shortLabel: 'HCHO',
    description: 'Formaldehyde concentration monitoring',
    table: 'hcho_sensor_data',
    timeCol: 'received_at',
    deviceCol: 'device_id',
    metrics: [
      { col: 'hcho_ppm',        label: 'HCHO',     unit: 'ppm', decimals: 3, alertAbove: 0.1 },
      { col: 'hcho_abs_ppm',    label: 'HCHO Abs', unit: 'ppm', decimals: 3 },
      { col: 'battery_percent', label: 'Battery',  unit: '%',   decimals: 0 },
    ],
  },
  {
    key: 'vibration',
    label: 'Vibration Sensors',
    shortLabel: 'Vibration',
    description: 'Triaxial acceleration & RMS vibration',
    table: 'vibration_sensor_data',
    timeCol: 'time',
    deviceCol: 'device_id',
    metrics: [
      { col: 'rms_x_avg',       label: 'RMS X', unit: 'm/s²', decimals: 3 },
      { col: 'rms_y_avg',       label: 'RMS Y', unit: 'm/s²', decimals: 3 },
      { col: 'rms_z_avg',       label: 'RMS Z', unit: 'm/s²', decimals: 3 },
      { col: 'temperature_avg', label: 'Temp',  unit: '°C',   decimals: 1 },
    ],
  },
  {
    key: 'xs770a',
    label: 'XS770A Vibration',
    shortLabel: 'XS770A',
    description: 'Velocity, acceleration & temperature',
    table: 'xs770a_data',
    timeCol: 'time',
    deviceCol: 'device_id',
    metrics: [
      { col: 'velocity_mm_s',     label: 'Velocity',     unit: 'mm/s', decimals: 2 },
      { col: 'acceleration_m_s2', label: 'Acceleration', unit: 'm/s²', decimals: 3 },
      { col: 'temperature_c',     label: 'Temp',         unit: '°C',   decimals: 1 },
    ],
  },
  {
    key: 'dragino_temp',
    label: 'Dragino Temp / Humidity',
    shortLabel: 'Dragino',
    description: 'SHT temperature & humidity sensors',
    table: 'dragino_temp_03',
    timeCol: 'received_at',
    deviceCol: 'device_id',
    metrics: [
      { col: 'tempc_sht', label: 'Temp',     unit: '°C',   decimals: 1 },
      { col: 'hum_sht',   label: 'Humidity', unit: '% RH', decimals: 1 },
      { col: 'bat_v',     label: 'Battery',  unit: 'V',    decimals: 2 },
    ],
  },
  {
    key: 'sensecap',
    label: 'SenseCAP Sensors',
    shortLabel: 'SenseCAP',
    description: 'Temperature & relative humidity',
    table: 'sensecap_s2101_payload',
    timeCol: 'local_time',
    deviceCol: 'device_id',
    metrics: [
      { col: 'temperature_c', label: 'Temp',     unit: '°C',   decimals: 1 },
      { col: 'humidity_rh',   label: 'Humidity', unit: '% RH', decimals: 1 },
      { col: 'battery_pct',   label: 'Battery',  unit: '%',    decimals: 0 },
    ],
  },
  {
    key: 'flow',
    label: 'Flow Meters',
    shortLabel: 'Flow',
    description: 'Water flow rate, velocity & accumulation',
    table: 'flow_meter_readings',
    timeCol: 'timestamp',
    deviceCol: 'device_id',
    metrics: [
      { col: 'flow_min',   label: 'Flow/min', unit: 'L/min', decimals: 2 },
      { col: 'flow_hour',  label: 'Flow/hr',  unit: 'L/hr',  decimals: 1 },
      { col: 'velocity',   label: 'Velocity', unit: 'm/s',   decimals: 3 },
      { col: 'accum_flow', label: 'Accum.',   unit: 'L',     decimals: 1 },
    ],
  },
  {
    key: 'sleep',
    label: 'Sleep Monitors',
    shortLabel: 'Sleep',
    description: 'Heart rate, breathing & presence detection',
    table: 'sleep_monitor_vitals',
    timeCol: 'received_at',
    deviceCol: 'device_id',
    metrics: [
      { col: 'heart_rate',  label: 'Heart Rate', unit: 'bpm',  decimals: 0 },
      { col: 'breath_rate', label: 'Breathing',  unit: '/min', decimals: 0 },
      { col: 'confidence',  label: 'Confidence', unit: '%',    decimals: 0 },
    ],
  },
  {
    key: 'esd',
    label: 'ESD Monitors',
    shortLabel: 'ESD',
    description: 'Electrostatic discharge & resistance',
    table: 'esd_monitoring',
    timeCol: 'created_at',
    deviceCol: 'device_id',
    metrics: [
      { col: 'resistance_ohm', label: 'Resistance', unit: 'Ω', decimals: 0 },
      { col: 'channel_status', label: 'Ch. Status', unit: '',  decimals: 0 },
    ],
  },
]

export function getCategoryByKey(key: string): CategoryConfig | undefined {
  return CATEGORIES.find(c => c.key === key)
}
