import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Explore } from '@/components/Explore'

export const metadata: Metadata = { title: 'Galerie' }

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Explore />
    </Suspense>
  )
}