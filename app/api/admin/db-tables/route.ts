import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const rows = await db`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      AND table_name NOT IN ('portal_categories', 'portal_metrics')
    ORDER BY table_name
  ` as { table_name: string }[]
  return NextResponse.json(rows.map(r => r.table_name))
}
