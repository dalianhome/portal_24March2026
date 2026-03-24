import postgres from 'postgres'

// Singleton to avoid creating new connections on every Server Component render
const globalForDb = globalThis as unknown as { db: ReturnType<typeof postgres> | undefined }

export const db = globalForDb.db ?? postgres(process.env.DATABASE_URL!, {
  max: 10,            // max connections in pool
  idle_timeout: 20,   // seconds before idle connection is closed
  connect_timeout: 10,
  ssl: 'require',     // most cloud PostgreSQL providers require SSL
  types: {
    // TIMESTAMP WITHOUT TIME ZONE (OID 1114) — postgres driver on Windows
    // parses these as local time (SGT), making timestamps appear 8h in the past.
    // Append 'Z' to force UTC interpretation.
    timestamp_utc: {
      to:        1114,
      from:      [1114],
      serialize: (x: Date) => x.toISOString(),
      parse:     (x: string) => new Date(x + 'Z'),
    },
  },
})

if (process.env.NODE_ENV !== 'production') globalForDb.db = db
