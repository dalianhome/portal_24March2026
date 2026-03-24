import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const table = searchParams.get('table')
  if (!table) return NextResponse.json({ error: 'table param required' }, { status: 400 })

  const rows = await db`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = ${table}
    ORDER BY ordinal_position
  ` as { column_name: string; data_type: string }[]

  return NextResponse.json(rows)
}
