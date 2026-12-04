'use client'

import Link from 'next/link'
import { fmt, useLocale } from '@/lib/i18n'
import { exhibits, exhibitsOfHall, getExhibit, hallOf, isFuture } from '@/data/museum'
import { ExhibitCard } from './ExhibitCard'
import { Icon } from './Icon'
import { Media } from './Media'
import { askGuide } from './DalilGuide'

export function ExhibitView({ slug }: { slug: string }) {
  const { t, tr } = useLocale()
  const e = getExhibit(slug)
  if (!e) return null

  const hall = hallOf(e.hall)
  const fut = isFuture(e)
  const idx = exhibits.findIndex((x) => x.slug === slug)
  const prev = exhibits[(idx - 1 + exhibits.length) % exhibits.length]
  const next = exhibits[(idx + 1) % exhibits.length]
  const siblings = exhibitsOfHall(hall.slug).filter((x) => x.slug !== slug)
  const credit = e.credit ? fmt(t.exhibit.credit, { c: e.credit, l: e.license ?? '' }) : t.exhibit.illus

  return (
    <article className="wrap page-top">
      <nav className="crumbs mono" aria-label="breadcrumb">
        <Link href="/explore">{t.explore.title}</Link>
        <span>/</span>
        <Link href={`/explore?hall=${hall.slug}`}>{tr(hall.name)}</Link>
      </nav>

      <div className="detail">
        <figure className="detail-media">
          <Media e={e} eager />
          <figcaption className="credit">{credit}</figcaption>
        </figure>

        <div className="detail-body">
          <div className="detail-meta">
            <span className="year-big mono">{e.year}</span>
            <span className={`era-badge ${fut ? 'f' : 'p'}`}>{fut ? t.era.future : t.era.past}</span>
          </div>
          <h1>{tr(e.title)}</h1>
          <p className="lead">{tr(e.summary)}</p>
          <p className="prose">{tr(e.text)}</p>

          <dl className="facts">
            <div>
              <dt className="mono">{t.exhibit.room}</dt>
              <dd>
                {hall.num} · {tr(hall.name)}
              </dd>
            </div>
            <div>
              <dt className="mono">{t.exhibit.year}</dt>
              <dd>{e.year}</dd>
            </div>
          </dl>

          <div className="actions">
            <a className="btn primary" href={`/3d?s=${e.slug}`} target="_blank" rel="noopener noreferrer">
              <Icon name="cube" size={18} />
              {t.exhibit.view3d}
            </a>
            <button className="btn ghost" onClick={() => askGuide(e.slug)}>
              <Icon name="guide" size={18} />
              {t.guide.ask}
            </button>
          </div>
        </div>
      </div>

      <nav className="pn">
        <Link href={`/exhibits/${prev.slug}`}>
          <Icon name="left" className="flip" />
          <span>
            <small className="mono">{t.exhibit.prev}</small>
            <b>{tr(prev.title)}</b>
          </span>
        </Link>
        <Link href={`/exhibits/${next.slug}`} className="end">
          <span>
            <small className="mono">{t.exhibit.next}</small>
            <b>{tr(next.title)}</b>
          </span>
          <Icon name="right" className="flip" />
        </Link>
      </nav>

      <section className="more">
        <h2>{t.exhibit.same}</h2>
        <div className="grid">
          {siblings.map((s, i) => (
            <ExhibitCard key={s.slug} e={s} i={i} />
          ))}
        </div>
      </section>
    </article>
  )
}