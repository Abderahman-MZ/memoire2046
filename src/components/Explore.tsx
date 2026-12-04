'use client'

import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'next/navigation'
import { fmt, useLocale } from '@/lib/i18n'
import { exhibits, halls, hallOf, isFuture } from '@/data/museum'
import { ExhibitCard } from './ExhibitCard'
import { Icon } from './Icon'

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function Explore() {
  const { t, tr, locale } = useLocale()
  const sp = useSearchParams()
  const [hall, setHall] = useState(sp.get('hall') ?? 'all')
  const [era, setEra] = useState<'all' | 'past' | 'future'>('all')
  const [q, setQ] = useState('')

  useEffect(() => {
    setHall(sp.get('hall') ?? 'all')
  }, [sp])

  const list = useMemo(() => {
    const s = norm(q.trim())
    return exhibits.filter((e) => {
      if (hall !== 'all' && e.hall !== hall) return false
      if (era === 'past' && isFuture(e)) return false
      if (era === 'future' && !isFuture(e)) return false
      if (!s) return true
      return norm(`${tr(e.title)} ${tr(e.summary)} ${tr(hallOf(e.hall).name)} ${e.year}`).includes(s)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hall, era, q, locale])

  const reset = () => {
    setHall('all')
    setEra('all')
    setQ('')
  }

  return (
    <div className="wrap page-top">
      <header className="page-head">
        <h1>{t.explore.title}</h1>
        <p>{fmt(t.explore.sub, { n: exhibits.length })}</p>
      </header>

      <div className="filters">
        <div className="chips" role="tablist">
          <button className={`chip-btn${hall === 'all' ? ' on' : ''}`} onClick={() => setHall('all')}>
            {t.explore.allHalls}
          </button>
          {halls.map((h) => (
            <button
              key={h.slug}
              className={`chip-btn${hall === h.slug ? ' on' : ''}`}
              onClick={() => setHall(h.slug)}
              style={{ '--a': h.accent } as CSSProperties}
            >
              <span className="dot" style={{ background: h.accent }} />
              {tr(h.name)}
            </button>
          ))}
        </div>
        <div className="filters-row">
          <div className="seg">
            {(
              [
                ['all', t.explore.eraAll],
                ['past', t.explore.eraPast],
                ['future', t.explore.eraFuture],
              ] as const
            ).map(([k, label]) => (
              <button key={k} className={era === k ? 'on' : ''} onClick={() => setEra(k)}>
                {label}
              </button>
            ))}
          </div>
          <label className="search-field">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && q && (e.stopPropagation(), setQ(''))}
              placeholder={t.explore.searchPh}
              aria-label={t.explore.searchPh}
              autoComplete="off"
              spellCheck={false}
            />
            {q && (
              <button type="button" className="icon-btn sm" onClick={() => setQ('')} aria-label={t.search.clear}>
                <Icon name="close" size={14} />
              </button>
            )}
          </label>
          <span className="count mono">{fmt(t.explore.count, { n: list.length })}</span>
        </div>
      </div>

      {list.length ? (
        <div className="grid">
          {list.map((e, i) => (
            <ExhibitCard key={e.slug} e={e} i={i} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <p>{t.explore.empty}</p>
          <button className="btn ghost" onClick={reset}>
            {t.explore.reset}
          </button>
        </div>
      )}
    </div>
  )
}
