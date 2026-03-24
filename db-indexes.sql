-- Run this once on your PostgreSQL database.
-- Makes the DISTINCT ON (device_id) query very fast even with millions of rows.

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sensor_data_device_time
  ON sensor_data (device_id, received_at DESC NULLS LAST);

-- Optional: index for time-range queries (getDeviceHistory)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sensor_data_device_received
  ON sensor_data (device_id, received_at)
  WHERE device_id IS NOT NULL;

-- Check the query plan after adding index:
-- EXPLAIN ANALYZE
-- SELECT DISTINCT ON (device_id) * FROM sensor_data
-- WHERE device_id IS NOT NULL
-- ORDER BY device_id, received_at DESC NULLS LAST;
