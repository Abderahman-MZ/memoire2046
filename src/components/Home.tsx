'use client'

import Link from 'next/link'
import { Fragment, type CSSProperties } from 'react'
import { useLocale } from '@/lib/i18n'
import { byYear, exhibits, exhibitsOfHall, getExhibit, halls, NOW } from '@/data/museum'
import { Media } from './Media'
import { Reveal } from './Reveal'
import { Icon } from './Icon'
import { CountUp } from './CountUp'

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
        <span className="hero-orb a" aria-hidden="true" />
        <span className="hero-orb b" aria-hidden="true" />
        <div className="wrap hero-in">
          <div className="hero-grid">
            <figure className="portrait">
              <div className="portrait-frame">
                <img
                  src="/images/hilbert/hilbert-1912.webp"
                  alt={t.hero.portrait}
                  width={437}
                  height={592}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <figcaption>
                <span className="mono">{t.hero.portraitCap}</span>
              </figcaption>
            </figure>

            <figure className="hq">
              <span className="hq-mark" aria-hidden="true">
                “
              </span>
              <blockquote>
                <h1>
                  {t.hero.quote.map((line, i) => (
                    <span key={i} className={i === 1 ? 'em' : undefined}>
                      {line}
                    </span>
                  ))}
                </h1>
              </blockquote>
              <figcaption className="hq-cap">
                <b>{t.hero.author}</b>
                <span>
                  {t.hero.role} · <span className="mono">{t.hero.year}</span>
                </span>
              </figcaption>
              <p className="hq-orig">
                <span className="tag mono" aria-hidden="true">
                  DE
                </span>
                <q lang="de" dir="ltr">{t.hero.original}</q>
              </p>
              <p className="hq-note">{t.hero.note}</p>
            </figure>
          </div>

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
              <dt className="mono">
                <CountUp to={exhibits.length} />
              </dt>
              <dd>{t.hero.stats.works}</dd>
            </div>
            <div>
              <dt className="mono">{halls.length}</dt>
              <dd>{t.hero.stats.halls}</dd>
            </div>
            <div>
              <dt className="mono">
                <CountUp to={40} duration={1400} />
              </dt>
              <dd>{t.hero.stats.years}</dd>
            </div>
          </dl>
        </div>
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