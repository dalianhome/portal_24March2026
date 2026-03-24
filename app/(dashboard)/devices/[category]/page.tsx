import { notFound } from 'next/navigation'
import { getCategoryByKey } from '@/lib/category-registry'
import { getLatestDeviceReadings, getRecentReadings } from '@/lib/device-pages'
import { CategoryPageClient } from '@/components/category-page-client'

export default async function DeviceCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>
}) {
  const { category } = await params
  const config = getCategoryByKey(category)
  if (!config) notFound()

  // Fetch device cards + recent readings table in parallel
  const [devices, recentRows] = await Promise.all([
    getLatestDeviceReadings(config),
    getRecentReadings(config, 300),
  ])

  return (
    <div className="space-y-5">

      {/* ── Page header ── */}
      <div>
        <h1 className="text-base font-semibold text-zinc-800 dark:text-zinc-200">{config.label}</h1>
        <p className="text-sm text-zinc-500 mt-0.5">{config.description}</p>
      </div>

      {/* ── Client sections: Devices, Trend, Data Readings (with threshold editing) ── */}
      <CategoryPageClient
        categoryKey={category}
        defaultMetrics={config.metrics}
        devices={devices}
        recentRows={recentRows}
        timeCol={config.timeCol}
        deviceCol={config.deviceCol}
      />

    </div>
  )
}
