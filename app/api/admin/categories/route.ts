import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET — list all categories with their metrics
export async function GET() {
  const rows = await db`
    SELECT
      c.key, c.label, c.short_label, c.description,
      c.table_name, c.time_col, c.device_col,
      c.sort_order, c.enabled,
      m.id AS metric_id, m.col, m.label AS metric_label,
      m.unit, m.decimals, m.warn_above, m.alert_above, m.sort_order AS metric_sort
    FROM portal_categories c
    LEFT JOIN portal_metrics m ON m.category_key = c.key
    ORDER BY c.sort_order, c.key, m.sort_order, m.id
  ` as Record<string, unknown>[]

  // Group by category
  const map = new Map<string, Record<string, unknown>>()
  for (const row of rows) {
    const key = String(row.key)
    if (!map.has(key)) {
      map.set(key, {
        key,
        label:      row.label,
        shortLabel: row.short_label,
        description: row.description,
        tableName:  row.table_name,
        timeCol:    row.time_col,
        deviceCol:  row.device_col,
        sortOrder:  row.sort_order,
        enabled:    row.enabled,
        metrics: [],
      })
    }
    if (row.metric_id) {
      (map.get(key)!.metrics as unknown[]).push({
        id:         row.metric_id,
        col:        row.col,
        label:      row.metric_label,
        unit:       row.unit,
        decimals:   row.decimals,
        warnAbove:  row.warn_above,
        alertAbove: row.alert_above,
        sortOrder:  row.metric_sort,
      })
    }
  }
  return NextResponse.json([...map.values()])
}

// POST — create new category
export async function POST(req: Request) {
  const body = await req.json()
  const { key, label, shortLabel, description, tableName, timeCol, deviceCol, sortOrder = 0, metrics = [] } = body

  if (!key || !label || !tableName || !timeCol || !deviceCol) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  await db`
    INSERT INTO portal_categories (key, label, short_label, description, table_name, time_col, device_col, sort_order)
    VALUES (${key}, ${label}, ${shortLabel ?? label}, ${description ?? ''}, ${tableName}, ${timeCol}, ${deviceCol}, ${sortOrder})
  `

  if (metrics.length > 0) {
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
