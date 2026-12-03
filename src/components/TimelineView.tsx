'use client'

import Link from 'next/link'
import { Fragment } from 'react'
import { useLocale } from '@/lib/i18n'
import { byYear, hallOf, NOW } from '@/data/museum'
import { Media } from './Media'
import { Reveal } from './Reveal'
import { TimeMachine } from './TimeMachine'

export function TimelineView() {
  const { t, tr } = useLocale()
  const list = byYear()
  const firstFuture = list.findIndex((e) => e.year > NOW)

  return (
    <div className="wrap page-top">
      <header className="page-head">
        <h1>{t.timeline.title}</h1>
        <p>{t.timeline.sub}</p>
      </header>

      <TimeMachine />

      <ol className="tlv">
        {list.map((e, i) => {
          const fut = e.year > NOW
          return (
            <Fragment key={e.slug}>
              {i === firstFuture && (
                <li className="tlv-today">
                  <span className="mono">{t.timeline.today}</span>
                </li>
              )}
              <li>
                <Reveal>
                  <Link href={`/exhibits/${e.slug}`} className={`tlv-row${fut ? ' f' : ''}`}>
                    <span className="tlv-year mono">{e.year}</span>
                    <span className="tlv-dot" />
                    <div className="tlv-card">
                      <div className="tlv-img">
                        <Media e={e} />
                      </div>
                      <div className="tlv-text">
                        <span className="kicker mono">
                          {hallOf(e.hall).num} · {tr(hallOf(e.hall).name)}
                        </span>
                        <h3>{tr(e.title)}</h3>
                        <p>{tr(e.summary)}</p>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              </li>
            </Fragment>
          )
        })}
      </ol>
    </div>
  )
}