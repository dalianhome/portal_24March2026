import { getDeviceHistory } from '@/lib/queries'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const deviceId = searchParams.get('deviceId')
  const hours = Number(searchParams.get('hours') ?? 24)

  if (!deviceId) return NextResponse.json({ error: 'deviceId required' }, { status: 400 })

  const data = await getDeviceHistory(deviceId, hours)
  return NextResponse.json(data)
}
