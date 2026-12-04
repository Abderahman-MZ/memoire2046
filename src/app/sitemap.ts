import type { MetadataRoute } from 'next'
import { exhibits } from '@/data/museum'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  const pages = ['', '/3d', '/explore', '/timeline', '/tours'].map((p) => ({ url: `${base}${p}/`, priority: p ? 0.8 : 1 }))
  return [...pages, ...exhibits.map((e) => ({ url: `${base}/exhibits/${e.slug}/`, priority: 0.6 }))]
}
