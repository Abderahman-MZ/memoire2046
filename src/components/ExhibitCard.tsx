'use client'

import Link from 'next/link'
import type { CSSProperties } from 'react'
import { useLocale } from '@/lib/i18n'
import { hallOf, isFuture, type Exhibit } from '@/data/museum'
import { Media } from './Media'

export function ExhibitCard({ e, i = 0 }: { e: Exhibit; i?: number }) {
  const { t, tr } = useLocale()
  const hall = hallOf(e.hall)
  const fut = isFuture(e)
  return (
    <Link
      href={`/exhibits/${e.slug}`}
      className="card"
      style={{ '--i': i, '--a': hall.accent } as CSSProperties}
    >
      <div className="card-media">
        <Media e={e} />
        <span className="year mono">{e.year}</span>
        <span className={`era ${fut ? 'f' : 'p'}`}>{fut ? t.era.future : t.era.past}</span>
      </div>
      <div className="card-body">
        <span className="kicker mono">
          {hall.num} · {tr(hall.name)}
        </span>
        <h3>{tr(e.title)}</h3>
        <p>{tr(e.summary)}</p>
      </div>
    </Link>
  )
}