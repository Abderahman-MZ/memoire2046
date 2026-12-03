'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLocale } from '@/lib/i18n'

type Prefs = { contrast: boolean; large: boolean; calm: boolean }
const KEY = 'm46-a11y'

export function A11y() {
  const { t } = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [p, setP] = useState<Prefs>({ contrast: false, large: false, calm: false })

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY)
      if (s) setP({ contrast: false, large: false, calm: false, ...JSON.parse(s) })
    } catch {}
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    const r = document.documentElement
    r.classList.toggle('a11y-contrast', p.contrast)
    r.classList.toggle('a11y-large', p.large)
    r.classList.toggle('a11y-calm', p.calm)
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {}
  }, [p, ready])

  if (pathname.startsWith('/3d')) return null

  const items: [keyof Prefs, string][] = [
    ['contrast', t.a11y.contrast],
    ['large', t.a11y.large],
    ['calm', t.a11y.calm],
  ]

  return (
    <div className="a11y">
      {open && (
        <div className="a11y-panel" role="group" aria-label={t.a11y.label}>
          {items.map(([k, label]) => (
            <label key={k} className="a11y-row">
              <input type="checkbox" checked={p[k]} onChange={() => setP((s) => ({ ...s, [k]: !s[k] }))} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      )}
      <button className="a11y-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t.a11y.label}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="4.5" r="2" />
          <path d="M5 8.5l7 1.5 7-1.5M12 10v5m0 0l-3 5m3-5l3 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}
