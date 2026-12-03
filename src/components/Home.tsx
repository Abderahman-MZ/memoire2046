'use client'

import Link from 'next/link'
import { Fragment, type CSSProperties } from 'react'
import { fmt, useLocale } from '@/lib/i18n'
import { byYear, exhibits, exhibitsOfHall, getExhibit, halls, NOW } from '@/data/museum'
import { Media } from './Media'
import { Reveal } from './Reveal'
import { Icon } from './Icon'

const MOSAIC = ['webb-first-light', 'crispr-scissors', 'canopy-grid', 'alphafold']

export function Home() {
  const { t, tr } = useLocale()
  const timeline = byYear()
  const firstFuture = timeline.findIndex((e) => e.year > NOW)
  const mosaic = MOSAIC.map((s) => getExhibit(s)!).filter(Boolean)

  return (
    <>
      {/* ───────── Hero */}
      <section className="hero">
        <img
          className="hero-bg"
          src="/images/hero-archive.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
        />
        <span className="hero-orb a" />
        <span className="hero-orb b" />
        <div className="wrap hero-in">
          <p className="eyebrow">
            <span className="dot" />
            {t.hero.eyebrow}
          </p>

          <h1 className="quote">
            {t.hero.quote.map((line, i) => (
              <span key={i} className={`q-line${i === 1 ? ' em' : ''}`}>
                <span style={{ '--i': i } as CSSProperties}>{line}</span>
              </span>
            ))}
          </h1>

          <p className="attrib">
            <b>{t.hero.author}</b>
            <span className="sep" />
            <span className="mono">{t.hero.context}</span>
            <em>{t.hero.original}</em>
          </p>

          <p className="lead hero-lead">
            {t.hero.lead.replace('{n}', String(exhibits.length))}
          </p>

          <div className="ctas">
            <Link href="/3d" className="btn primary">
              <Icon name="cube" size={18} />
              {t.hero.cta3d}
            </Link>
            <Link href="/explore" className="btn ghost">
              {t.hero.ctaExplore}
              <Icon name="arrow" size={18} className="flip" />
            </Link>
          </div>

          <dl className="stats">
            <div>
              <dt className="mono">{exhibits.length}</dt>
              <dd>{t.hero.stats.works}</dd>
            </div>
            <div>
              <dt className="mono">{halls.length}</dt>
              <dd>{t.hero.stats.halls}</dd>
            </div>
            <div>
              <dt className="mono">40</dt>
              <dd>{t.hero.stats.years}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ───────── Hilbert */}
      <section className="section wrap">
        <Reveal>
          <div className="hilbert">
            <figure className="hilbert-fig">
              <img
                src="/images/hilbert/hilbert-1912.webp"
                alt={t.hero.author}
                loading="lazy"
                decoding="async"
              />
            </figure>

            <div className="hilbert-body">
              <p className="kicker mono">{t.hilbert.kicker}</p>
              <h2>{t.hilbert.title}</h2>

              <blockquote className="hilbert-quote">
                {t.hero.quote.map((l, i) => (
                  <span key={i}>{l}</span>
                ))}
              </blockquote>

              <p className="prose">{t.hilbert.text}</p>
              <small className="hilbert-cap mono">{t.hilbert.caption}</small>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ───────── Deux façons de visiter */}
      <section className="section wrap">
        <Reveal>
          <header className="sec-head">
            <h2>{t.ways.title}</h2>
            <p>{t.ways.sub}</p>
          </header>
        </Reveal>

        <div className="ways">
          <Reveal>
            <Link href="/3d" className="way">
              <img
                src="/images/room-omega.webp"
                alt=""
                loading="lazy"
                decoding="async"
                className="way-bg"
              />
              <div className="way-body">
                <span className="chip">
                  <Icon name="cube" size={15} /> 3D
                </span>
                <h3>{t.ways.tour3d.title}</h3>
                <p>{t.ways.tour3d.text}</p>
                <span className="way-cta">
                  {t.ways.tour3d.cta}
                  <Icon name="arrow" size={18} className="flip" />
                </span>
              </div>
            </Link>
          </Reveal>

          <Reveal delay={120}>
            <Link href="/explore" className="way">
              <div className="mosaic" aria-hidden="true">
                {mosaic.map((e) => (
                  <div key={e.slug}>
                    <Media e={e} />
                  </div>
                ))}
              </div>
              <div className="way-body">
                <span className="chip">
                  <Icon name="grid" size={15} /> {exhibits.length}
                </span>
                <h3>{t.ways.gallery.title}</h3>
                <p>{t.ways.gallery.text}</p>
                <span className="way-cta">
                  {t.ways.gallery.cta}
                  <Icon name="arrow" size={18} className="flip" />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ───────── Huit salles : éventail de cartes */}
      <section className="section halls-sec">
        <div className="wrap">
          <Reveal>
            <header className="sec-head">
              <h2>{t.halls.title}</h2>
              <p>{t.halls.sub}</p>
            </header>
          </Reveal>
        </div>

        <div className="wrap">
          <div className="fan">
            {halls.map((h, i) => {
              const c = i - 3.5

              return (
                <Link
                  key={h.slug}
                  href={`/explore?hall=${h.slug}`}
                  className="fan-card"
                  style={
                    {
                      '--r': `${(c * 4.2).toFixed(2)}deg`,
                      '--y': `${Math.round(c * c * 3.4)}px`,
                      '--a': h.accent,
                    } as CSSProperties
                  }
                >
                  <img src={h.image} alt="" loading="lazy" decoding="async" />
                  <span className="fan-shade" />
                  <span className="fan-num mono">{h.num}</span>
                  <span className="fan-info">
                    <b>{tr(h.name)}</b>
                    <small>{tr(h.tagline)}</small>
                    <em className="mono">
                      {t.halls.count.replace('{n}', String(exhibitsOfHall(h.slug).length))}
                    </em>
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ───────── Chronologie */}
      <section className="section tl-sec">
        <div className="wrap">
          <Reveal>
            <header className="sec-head row">
              <div>
                <h2 className="mono-title">{t.timelineHome.title}</h2>
                <p>{t.timelineHome.sub}</p>
              </div>
              <Link href="/timeline" className="btn ghost">
                {t.timelineHome.cta}
                <Icon name="arrow" size={18} className="flip" />
              </Link>
            </header>
          </Reveal>
        </div>

        <div className="tl-strip">
          <div className="tl-track">
            {timeline.map((e, i) => (
              <Fragment key={e.slug}>
                {i === firstFuture && (
                  <div className="tl-here">
                    <span className="mono">{t.timelineHome.here}</span>
                  </div>
                )}

                <Link
                  href={`/exhibits/${e.slug}`}
                  className={`tl-item${e.year > NOW ? ' f' : ''}`}
                >
                  <div className="tl-img">
                    <Media e={e} />
                  </div>
                  <span className="tl-year mono">{e.year}</span>
                  <b>{tr(e.title)}</b>
                </Link>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}