'use client'

import Link from 'next/link'
import { fmt, useLocale } from '@/lib/i18n'
import { getExhibit, tours } from '@/data/museum'
import { Icon } from './Icon'
import { Media } from './Media'
import { Reveal } from './Reveal'

export function ToursView() {
  const { t, tr } = useLocale()
  return (
    <div className="wrap page-top">
      <header className="page-head">
        <h1>{t.tours.title}</h1>
        <p>{t.tours.sub}</p>
      </header>

      <div className="routes">
        {tours.map((tour, ti) => {
          const stops = tour.stops.map((s) => getExhibit(s)!).filter(Boolean)
          return (
            <Reveal key={tour.id}>
              <section className="route">
                <div className="route-head">
                  <span className="route-n mono">{String(ti + 1).padStart(2, '0')}</span>
                  <div>
                    <h2>{tr(tour.title)}</h2>
                    <p>{tr(tour.desc)}</p>
                  </div>
                  <Link href={`/exhibits/${stops[0].slug}`} className="btn ghost">
                    {t.tours.start}
                    <Icon name="arrow" size={18} className="flip" />
                  </Link>
                </div>
                <div className="stops">
                  {stops.map((e, i) => (
                    <Link key={e.slug} href={`/exhibits/${e.slug}`} className="stop">
                      <div className="stop-img">
                        <Media e={e} />
                        <span className="stop-n mono">{i + 1}</span>
                      </div>
                      <small className="mono">{e.year}</small>
                      <b>{tr(e.title)}</b>
                    </Link>
                  ))}
                </div>
                <p className="route-count mono">{fmt(t.tours.steps, { n: stops.length })}</p>
              </section>
            </Reveal>
          )
        })}
      </div>
    </div>
  )
}