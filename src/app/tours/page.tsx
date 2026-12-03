import type { Metadata } from 'next'
import { ToursView } from '@/components/ToursView'

export const metadata: Metadata = { title: 'Parcours — Mémoire 2046' }

export default function Page() {
  return <ToursView />
}