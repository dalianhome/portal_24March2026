-- ============================================================
-- Run this ONCE in your Supabase SQL editor to enable
-- dynamic category management (no more hardcoding).
-- ============================================================

CREATE TABLE IF NOT EXISTS portal_categories (
  key          TEXT PRIMARY KEY,
  label        TEXT NOT NULL,
  short_label  TEXT NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  table_name   TEXT NOT NULL,
  time_col     TEXT NOT NULL,
  device_col   TEXT NOT NULL,
  sort_order   INT  NOT NULL DEFAULT 0,
  enabled      BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portal_metrics (
  id           SERIAL PRIMARY KEY,
  category_key TEXT NOT NULL REFERENCES portal_categories(key) ON DELETE CASCADE,
  col          TEXT NOT NULL,
  label        TEXT NOT NULL,
  unit         TEXT NOT NULL DEFAULT '',
  decimals     INT  NOT NULL DEFAULT 1,
  warn_above   NUMERIC,
  alert_above  NUMERIC,
  sort_order   INT  NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_portal_metrics_category ON portal_metrics(category_key, sort_order);

-- ── Seed with existing categories ────────────────────────────────────────────
-- (safe to re-run — skips rows that already exist)

INSERT INTO portal_categories (key, label, short_label, description, table_name, time_col, device_col, sort_order) VALUES
  ('iaq',          'IAQ / Air Quality',         'IAQ',       'CO₂, temperature, humidity & TVOC monitoring',    'sensor_data',            'received_at', 'device_id', 1),
  ('hcho',         'HCHO / Formaldehyde',        'HCHO',      'Formaldehyde concentration monitoring',           'hcho_sensor_data',       'received_at', 'device_id', 2),
  ('vibration',    'Vibration Sensors',          'Vibration', 'Triaxial acceleration & RMS vibration',           'vibration_sensor_data',  'time',        'device_id', 3),
  ('xs770a',       'XS770A Vibration',           'XS770A',    'Velocity, acceleration & temperature',            'xs770a_data',            'time',        'device_id', 4),
  ('dragino_temp', 'Dragino Temp / Humidity',    'Dragino',   'SHT temperature & humidity sensors',              'dragino_temp_03',        'received_at', 'device_id', 5),
  ('sensecap',     'SenseCAP Sensors',           'SenseCAP',  'Temperature & relative humidity',                 'sensecap_s2101_payload', 'local_time',  'device_id', 6),
  ('flow',         'Flow Meters',                'Flow',      'Water flow rate, velocity & accumulation',        'flow_meter_readings',    'timestamp',   'device_id', 7),
  ('sleep',        'Sleep Monitors',             'Sleep',     'Heart rate, breathing & presence detection',      'sleep_monitor_vitals',   'received_at', 'device_id', 8),
  ('esd',          'ESD Monitors',               'ESD',       'Electrostatic discharge & resistance',            'esd_monitoring',         'created_at',  'device_id', 9)
ON CONFLICT (key) DO NOTHING;

INSERT INTO portal_metrics (category_key, col, label, unit, decimals, warn_above, alert_above, sort_order) VALUES
  -- IAQ
  ('iaq', 'co2',         'CO₂',      'ppm',   0, 800,  1000, 1),
  ('iaq', 'temperature', 'Temp',     '°C',    1, 28,   30,   2),
  ('iaq', 'humidity',    'Humidity', '% RH',  1, 70,   80,   3),
  ('iaq', 'tvoc',        'TVOC',     'mg/m³', 2, 0.3,  0.5,  4),
  ('iaq', 'battery',     'Battery',  '%',     0, NULL, NULL,  5),
  -- HCHO
  ('hcho', 'hcho_ppm',        'HCHO',     'ppm', 3, NULL, 0.1,  1),
  ('hcho', 'hcho_abs_ppm',    'HCHO Abs', 'ppm', 3, NULL, NULL, 2),
  ('hcho', 'battery_percent', 'Battery',  '%',   0, NULL, NULL, 3),
  -- Vibration
  ('vibration', 'rms_x_avg',       'RMS X', 'm/s²', 3, NULL, NULL, 1),
  ('vibration', 'rms_y_avg',       'RMS Y', 'm/s²', 3, NULL, NULL, 2),
  ('vibration', 'rms_z_avg',       'RMS Z', 'm/s²', 3, NULL, NULL, 3),
  ('vibration', 'temperature_avg', 'Temp',  '°C',   1, NULL, NULL, 4),
  -- XS770A
  ('xs770a', 'velocity_mm_s',     'Velocity',     'mm/s', 2, NULL, NULL, 1),
  ('xs770a', 'acceleration_m_s2', 'Acceleration', 'm/s²', 3, NULL, NULL, 2),
  ('xs770a', 'temperature_c',     'Temp',         '°C',   1, NULL, NULL, 3),
  -- Dragino
  ('dragino_temp', 'tempc_sht', 'Temp',     '°C',   1, NULL, NULL, 1),
  ('dragino_temp', 'hum_sht',   'Humidity', '% RH', 1, NULL, NULL, 2),
  ('dragino_temp', 'bat_v',     'Battery',  'V',    2, NULL, NULL, 3),
  -- SenseCAP
  ('sensecap', 'temperature_c', 'Temp',     '°C',   1, NULL, NULL, 1),
  ('sensecap', 'humidity_rh',   'Humidity', '% RH', 1, NULL, NULL, 2),
  ('sensecap', 'battery_pct',   'Battery',  '%',    0, NULL, NULL, 3),
  -- Flow
  ('flow', 'flow_min',   'Flow/min', 'L/min', 2, NULL, NULL, 1),
  ('flow', 'flow_hour',  'Flow/hr',  'L/hr',  1, NULL, NULL, 2),
  ('flow', 'velocity',   'Velocity', 'm/s',   3, NULL, NULL, 3),
  ('flow', 'accum_flow', 'Accum.',   'L',     1, NULL, NULL, 4),
  -- Sleep
  ('sleep', 'heart_rate',  'Heart Rate', 'bpm',  0, NULL, NULL, 1),
  ('sleep', 'breath_rate', 'Breathing',  '/min', 0, NULL, NULL, 2),
  ('sleep', 'confidence',  'Confidence', '%',    0, NULL, NULL, 3),
  -- ESD
  ('esd', 'resistance_ohm', 'Resistance', 'Ω', 0, NULL, NULL, 1),
  ('esd', 'channel_status', 'Ch. Status', '',  0, NULL, NULL, 2)
ON CONFLICT DO NOTHING;
