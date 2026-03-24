import { db } from '@/lib/db'
import { getCategoryByKey } from '@/lib/category-registry'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const deviceId = searchParams.get('deviceId')
  const rawHours = Number(searchParams.get('hours'))
  const hours    = Math.min(Number.isFinite(rawHours) && rawHours > 0 ? rawHours : 24, 720)

  if (!category || !deviceId)
    return NextResponse.json({ error: 'category and deviceId required' }, { status: 400 })

  const config = getCategoryByKey(category)
  if (!config)
    return NextResponse.json({ error: 'Unknown category' }, { status: 404 })

  try {
    const rows = await db`
      SELECT *
      FROM ${db(config.table)}
      WHERE ${db(config.deviceCol)}::text = ${deviceId}
        AND ${db(config.timeCol)} >= NOW() - (${hours} || ' hours')::interval
      ORDER BY ${db(config.timeCol)} ASC
      LIMIT 2000
    ` as Record<string, unknown>[]

    // Serialize: Date → ISO string, BigInt → number
    const safe = rows.map(row =>
      Object.fromEntries(
        Object.entries(row).map(([k, v]) => [
          k,
          v instanceof Date  ? v.toISOString() :
          typeof v === 'bigint' ? Number(v) :
          v ?? null,
        ])
      )
    )

    return new NextResponse(JSON.stringify(safe), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (e) {
    console.error('[device-history]', e)
    return NextResponse.json({ error: 'Failed to fetch device history' }, { status: 500 })
  }
}
