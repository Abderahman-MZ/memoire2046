import type { Metadata } from 'next'
import { TimelineView } from '@/components/TimelineView'

export const metadata: Metadata = { title: 'Chronologie — Mémoire 2046' }

export default function Page() {
  return <TimelineView />
}