'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useLocale } from '@/lib/i18n'
import { byYear, hallOf, NOW } from '@/data/museum'
import { Media } from './Media'

export function TimeMachine() {
  const { t, tr } = useLocale()
  const list = useMemo(() => byYear(), [])
  const [year, setYear] = useState(NOW)
  const [stable, setStable] = useState(true)

  const future = year > NOW
  const fading = future && !stable

  const near = useMemo(
    () =>
      [...list]
        .sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year) || a.year - b.year)
        .slice(0, 3),
    [list, year],
  )

  const onChange = (v: number) => {
    setYear(v)
    setStable(v <= NOW)
  }

  return (
    <section className="tm" aria-labelledby="tm-title">
      <div className="tm-head">
        <h2 id="tm-title">{t.tm.title}</h2>
        <p>{t.tm.sub}</p>
      </div>

      <div className="tm-ctl">
        <span className={`tm-year mono${future ? ' f' : ''}`}>{year}</span>
        <input
          type="range"
          min={2006}
          max={2046}
          step={1}
          value={year}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={t.tm.year}
          className="tm-range"
        />
        <span className={`tm-badge${future ? ' f' : ''}`}>{future ? t.tm.future : t.tm.past}</span>
      </div>

      <p className="tm-near mono">{t.tm.nearest}</p>

      <div className={`tm-grid${fading ? ' fading' : ''}`} aria-live="polite">
        {near.map((e) => (
          <Link key={e.slug} href={`/exhibits/${e.slug}`} className="tm-card">
            <div className="tm-img">
              <Media e={e} />
            </div>
            <span className="kicker mono" style={{ '--a': hallOf(e.hall).accent } as React.CSSProperties}>
              {e.year} · {tr(hallOf(e.hall).name)}
            </span>
            <b>{tr(e.title)}</b>
          </Link>
        ))}
        {fading && <span className="tm-warn mono">{t.tm.fading}</span>}
      </div>

      {fading && (
        <button className="btn primary sm tm-stab" onClick={() => setStable(true)}>
          {t.tm.stabilize}
        </button>
      )}
    </section>
  )
}