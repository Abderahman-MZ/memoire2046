import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Explore } from '@/components/Explore'

export const metadata: Metadata = { title: 'Galerie — Mémoire 2046' }

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Explore />
    </Suspense>
  )
}