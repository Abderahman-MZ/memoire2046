'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LOCALES, useLocale } from '@/lib/i18n'
import { exhibits, hallOf } from '@/data/museum'
import { Icon } from './Icon'
import { DalilGuide } from './DalilGuide'

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function useAmbient() {
  const [on, setOn] = useState(false)
  const ref = useRef<{ stop: () => void } | null>(null)

  const toggle = useCallback(() => {
    if (ref.current) {
      ref.current.stop()
      ref.current = null
      setOn(false)
      return
    }
    const Ctor =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, ctx.currentTime)
    master.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 2)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 520
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.frequency.value = 0.1
    lfoGain.gain.value = 180
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    lfo.start()
    const oscs = [110, 164.81, 220, 329.63].map((f, i) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = i % 2 ? 'triangle' : 'sine'
      o.frequency.value = f
      g.gain.value = 0.25 / (i + 1)
      o.connect(g)
      g.connect(filter)
      o.start()
      return o
    })
    filter.connect(master)
    master.connect(ctx.destination)
    ref.current = {
      stop: () => {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3)
        window.setTimeout(() => {
          oscs.forEach((o) => o.stop())
          lfo.stop()
          void ctx.close()
        }, 900)
      },
    }
    setOn(true)
  }, [])

  useEffect(() => () => ref.current?.stop(), [])
  return { on, toggle }
}

function LangMenu() {
  const { locale, setLocale, t } = useLocale()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const current = LOCALES.find((l) => l.code === locale)!

  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div className="lang" ref={box}>
      <button
        className="lang-btn"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.lang}
      >
        <Icon name="globe" size={16} />
        <span className="mono">{current.short}</span>
        <Icon name="chevron" size={14} className={open ? 'rot' : ''} />
      </button>
      {open && (
        <ul className="lang-menu" role="listbox">
          {LOCALES.map((l) => (
            <li key={l.code}>
              <button
                role="option"
                aria-selected={l.code === locale}
                className={l.code === locale ? 'on' : ''}
                onClick={() => {
                  setLocale(l.code)
                  setOpen(false)
                }}
              >
                <span>{l.native}</span>
                <span className="mono">{l.short}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, tr, locale } = useLocale()
  const router = useRouter()
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQ('')
      setIdx(0)
      window.setTimeout(() => input.current?.focus(), 30)
    }
  }, [open])

  const results = useMemo(() => {
    const s = norm(q.trim())
    const list = s
      ? exhibits.filter((e) =>
          norm(`${tr(e.title)} ${tr(e.summary)} ${tr(hallOf(e.hall).name)} ${e.year}`).includes(s),
        )
      : exhibits.slice(0, 8)
    return list.slice(0, 8)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, locale])

  if (!open) return null

  const go = (slug: string) => {
    onClose()
    router.push(`/exhibits/${slug}`)
  }

  return (
    <div className="srch-ov" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="srch" role="dialog" aria-modal="true" aria-label={t.search.label}>
        <div className="srch-in">
          <Icon name="search" size={20} />
          <input
            ref={input}
            value={q}
            placeholder={t.search.placeholder}
            onChange={(e) => {
              setQ(e.target.value)
              setIdx(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setIdx((i) => Math.min(i + 1, results.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setIdx((i) => Math.max(i - 1, 0))
              } else if (e.key === 'Enter' && results[idx]) go(results[idx].slug)
              else if (e.key === 'Escape') onClose()
            }}
          />
          <button className="icon-btn sm" onClick={onClose} aria-label={t.nav.close}>
            <Icon name="close" size={16} />
          </button>
        </div>
        <ul className="srch-list">
          {results.length === 0 && <li className="srch-empty">{t.search.empty}</li>}
          {results.map((e, i) => (
            <li key={e.slug}>
              <button className={`srch-item${i === idx ? ' on' : ''}`} onMouseEnter={() => setIdx(i)} onClick={() => go(e.slug)}>
                <span className="dot" style={{ background: hallOf(e.hall).accent }} />
                <span className="srch-t">
                  <b>{tr(e.title)}</b>
                  <small>{tr(hallOf(e.hall).name)}</small>
                </span>
                <span className="mono">{e.year}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="srch-foot mono">{t.search.hint}</div>
      </div>
    </div>
  )
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const immersive = pathname.startsWith('/3d')
  const { t } = useLocale()
  const sound = useAmbient()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => setMenu(false), [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch((s) => !s)
      } else if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault()
        setSearch(true)
      } else if (e.key === 'Escape') {
        setSearch(false)
        setMenu(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : ''
  }, [menu])

  if (immersive) return <>{children}</>

  const links = [
    { href: '/3d', label: t.nav.tour3d, accent: true },
    { href: '/explore', label: t.nav.explore },
    { href: '/timeline', label: t.nav.timeline },
    { href: '/tours', label: t.nav.tours },
  ]
  const active = (href: string) =>
    href === '/explore' ? pathname.startsWith('/explore') || pathname.startsWith('/exhibits') : pathname.startsWith(href)

  return (
    <>
      <header className={`hdr${scrolled ? ' scrolled' : ''}`}>
        <div className="wrap hdr-in">
          <Link href="/" className="logo" aria-label={t.brand}>
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
              <circle cx="13" cy="13" r="11.5" fill="none" stroke="currentColor" strokeWidth="1.4" opacity=".5" />
              <circle cx="13" cy="13" r="6.5" fill="none" stroke="var(--amber)" strokeWidth="1.6" />
              <circle cx="13" cy="13" r="2.2" fill="var(--amber)" />
            </svg>
            <span>
              Mémoire <b className="mono">2046</b>
            </span>
          </Link>

          <nav className="nav" aria-label="Navigation">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={l.accent ? 'nav-3d' : ''}
                aria-current={active(l.href) ? 'page' : undefined}
              >
                {l.accent && <Icon name="cube" size={16} />}
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hdr-act">
            <button className="search-btn" onClick={() => setSearch(true)} aria-label={t.search.label}>
              <Icon name="search" size={17} />
              <span className="sb-text">{t.search.label}</span>
              <kbd className="kbd mono">⌘K</kbd>
            </button>
            <button
              className="icon-btn"
              onClick={sound.toggle}
              aria-label={sound.on ? t.sound.on : t.sound.off}
              aria-pressed={sound.on}
              title={sound.on ? t.sound.on : t.sound.off}
            >
              <Icon name={sound.on ? 'sound' : 'mute'} size={18} />
            </button>
            <LangMenu />
            <button className="icon-btn burger" onClick={() => setMenu(true)} aria-label={t.nav.menu}>
              <Icon name="menu" size={20} />
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="mm" role="dialog" aria-modal="true">
          <div className="wrap mm-in">
            <div className="mm-top">
              <span className="mono">{t.brand}</span>
              <button className="icon-btn" onClick={() => setMenu(false)} aria-label={t.nav.close}>
                <Icon name="close" size={20} />
              </button>
            </div>
            <nav className="mm-links">
              {links.map((l, i) => (
                <Link key={l.href} href={l.href} style={{ animationDelay: `${i * 70}ms` }}>
                  {l.label}
                </Link>
              ))}
              <button style={{ animationDelay: '280ms' }} onClick={() => { setMenu(false); setSearch(true) }}>
                {t.search.label}
              </button>
            </nav>
          </div>
        </div>
      )}

      <main>{children}</main>

      <footer className="ftr">
        <div className="wrap ftr-grid">
          <div className="ftr-brand">
            <Link href="/" className="logo">
              <svg width="24" height="24" viewBox="0 0 26 26" aria-hidden="true">
                <circle cx="13" cy="13" r="11.5" fill="none" stroke="currentColor" strokeWidth="1.4" opacity=".5" />
                <circle cx="13" cy="13" r="6.5" fill="none" stroke="var(--amber)" strokeWidth="1.6" />
                <circle cx="13" cy="13" r="2.2" fill="var(--amber)" />
              </svg>
              <span>
                Mémoire <b className="mono">2046</b>
              </span>
            </Link>
            <p>{t.footer.tagline}</p>
          </div>
          <div className="ftr-col">
            <h4 className="mono">{t.footer.discover}</h4>
            {links.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="ftr-col">
            <h4 className="mono">2026</h4>
            <span>{t.footer.edition}</span>
            <span>{t.footer.made}</span>
          </div>
        </div>
      </footer>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />
      <DalilGuide />
    </>
  )
}