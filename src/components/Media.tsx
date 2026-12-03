'use client'

import { useState } from 'react'
import { useLocale } from '@/lib/i18n'
import { hallOf, type Exhibit } from '@/data/museum'
import { Art } from './Art'

export function Media({ e, eager = false, className = '' }: { e: Exhibit; eager?: boolean; className?: string }) {
  const { tr } = useLocale()
  const [failed, setFailed] = useState(false)
  if (e.image && !failed) {
    return (
      <img
        className={`media ${className}`}
        src={e.image}
        alt={tr(e.title)}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
        onError={() => setFailed(true)}
      />
    )
  }
  return <Art slug={e.slug} accent={hallOf(e.hall).accent} className={className} />
}