import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PUT — update category (replaces metrics)
export async function PUT(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  const body = await req.json()
  const { label, shortLabel, description, tableName, timeCol, deviceCol, sortOrder, enabled, metrics } = body

  if (label !== undefined) {
    await db`
      UPDATE portal_categories SET
        label       = ${label},
        short_label = ${shortLabel ?? label},
        description = ${description ?? ''},
        table_name  = ${tableName},
        time_col    = ${timeCol},
        device_col  = ${deviceCol},
        sort_order  = ${sortOrder ?? 0},
        enabled     = ${enabled ?? true}
      WHERE key = ${key}
    `
  } else if (enabled !== undefined) {
    // Toggle-only call
    await db`UPDATE portal_categories SET enabled = ${enabled} WHERE key = ${key}`
    return NextResponse.json({ ok: true })
  }

  // Replace metrics if provided
  if (Array.isArray(metrics)) {
    await db`DELETE FROM portal_metrics WHERE category_key = ${key}`
    for (let i = 0; i < metrics.length; i++) {
      const m = metrics[i]
      await db`
        INSERT INTO portal_metrics (category_key, col, label, unit, decimals, warn_above, alert_above, sort_order)
        VALUES (${key}, ${m.col}, ${m.label}, ${m.unit ?? ''}, ${m.decimals ?? 1}, ${m.warnAbove ?? null}, ${m.alertAbove ?? null}, ${i})
      `
    }
  }

  return NextResponse.json({ ok: true })
}

// DELETE — remove category and its metrics (cascade)
export async function DELETE(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  await db`DELETE FROM portal_categories WHERE key = ${key}`
  return NextResponse.json({ ok: true })
}
