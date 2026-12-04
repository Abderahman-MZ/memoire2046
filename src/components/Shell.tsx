'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as RKeyboardEvent } from 'react'
import { fmt, LOCALES, useLocale } from '@/lib/i18n'
import { ambient } from '@/lib/ambient'
import { useTheme } from '@/lib/theme'
import { exhibits, hallOf, halls, isFuture } from '@/data/museum'
import { Icon } from './Icon'
import { Media } from './Media'
import { DalilGuide } from './DalilGuide'

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/* ────────────────────────── Shared state hooks */

export function useAmbient() {
  const on = useSyncExternalStore(
    ambient.subscribe,
    () => ambient.on,
    () => false,
  )
  return { on, toggle: ambient.toggle }
}

function useIsMac() {
  const [mac, setMac] = useState(true)
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), [])
  return mac
}

/* ────────────────────────── Small controls */

export function SoundButton({ className = 'icon-btn' }: { className?: string }) {
  const { t } = useLocale()
  const sound = useAmbient()
  const label = sound.on ? t.sound.on : t.sound.off
  return (
    <button className={className} onClick={sound.toggle} aria-label={label} aria-pressed={sound.on} title={label}>
      {sound.on ? (
        <span className="eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Icon name="music" size={17} />
      )}
    </button>
  )
}

export function ThemeButton({ className = 'icon-btn' }: { className?: string }) {
  const { t } = useLocale()
  const { theme, toggle } = useTheme()
  const [spin, setSpin] = useState(false)
  const label = theme === 'dark' ? t.theme.toLight : t.theme.toDark
  return (
    <button
      className={`${className} theme-btn${spin ? ' spin' : ''}`}
      onClick={() => {
        toggle()
        setSpin(false)
        requestAnimationFrame(() => setSpin(true))
      }}
      onAnimationEnd={() => setSpin(false)}
      aria-label={label}
      title={label}
    >
      <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={17} />
    </button>
  )
}

function LangMenu() {
  const { locale, setLocale, t } = useLocale()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const current = LOCALES.find((l) => l.code === locale)!

  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', down)
    // Focus the active option for keyboard users
    box.current?.querySelector<HTMLButtonElement>('.lang-opt.on')?.focus()
    return () => document.removeEventListener('mousedown', down)
  }, [open])

  const onMenuKey = (e: RKeyboardEvent) => {
    const items = Array.from(box.current?.querySelectorAll<HTMLButtonElement>('.lang-opt') ?? [])
    const i = items.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      items[(i + 1) % items.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      items[(i - 1 + items.length) % items.length]?.focus()
    } else if (e.key === 'Escape') {
      e.stopPropagation()
      setOpen(false)
      btn.current?.focus()
    } else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <div className="lang" ref={box}>
      <button
        ref={btn}
        className="lang-btn"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.lang} : ${current.native}`}
      >
        <Icon name="globe" size={16} />
        <span className="mono">{current.short}</span>
        <Icon name="chevron" size={14} className="chev" />
      </button>
      {open && (
        <div className="lang-menu" role="menu" aria-label={t.langTitle} onKeyDown={onMenuKey}>
          <p className="lang-menu-title" aria-hidden="true">
            {t.langTitle}
          </p>
          {LOCALES.map((l) => (
            <button
              key={l.code}
              role="menuitemradio"
              aria-checked={l.code === locale}
              className={`lang-opt${l.code === locale ? ' on' : ''}`}
              lang={l.code}
              onClick={() => {
                setLocale(l.code)
                setOpen(false)
                btn.current?.focus()
              }}
            >
              <span className="code mono">{l.short}</span>
              <span className="names">
                <b>{l.native}</b>
                <small>{l.latin}</small>
              </span>
              <Icon name="check" size={16} className="check" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ────────────────────────── Search */

function Highlight({ text, q }: { text: string; q: string }) {
  const s = norm(q.trim())
  if (!s) return <>{text}</>
  // norm() keeps string length for NFD-stripped Latin, so indices line up in practice
  const i = norm(text).indexOf(s)
  if (i < 0 || norm(text).length !== text.length) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + s.length)}</mark>
      {text.slice(i + s.length)}
    </>
  )
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, tr, locale } = useLocale()
  const router = useRouter()
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!open) return
    setQ('')
    setIdx(0)
    const id = window.setTimeout(() => input.current?.focus(), 30)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(id)
      document.body.style.overflow = prev
    }
  }, [open])

  const results = useMemo(() => {
    const s = norm(q.trim())
    if (!s) return exhibits.filter((_, i) => i % 6 === 0).slice(0, 6)
    return exhibits
      .map((e) => {
        const title = norm(tr(e.title))
        const score = title.startsWith(s) ? 0 : title.includes(s) ? 1 : String(e.year).includes(s) ? 2 : 3
        return { e, score }
      })
      .filter(({ e, score }) => score < 3 || norm(`${tr(e.summary)} ${tr(hallOf(e.hall).name)}`).includes(s))
      .sort((a, b) => a.score - b.score)
      .slice(0, 12)
      .map((r) => r.e)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, locale])

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${idx}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [idx])

  if (!open) return null

  const go = (href: string) => {
    onClose()
    router.push(href)
  }

  return (
    <div className="srch-ov" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="srch" role="dialog" aria-modal="true" aria-label={t.search.label}>
        <div className="srch-in">
          <Icon name="search" size={20} />
          <input
            ref={input}
            type="search"
            value={q}
            placeholder={t.search.placeholder}
            aria-label={t.search.label}
            aria-controls="srch-results"
            aria-activedescendant={results[idx] ? `srch-${results[idx].slug}` : undefined}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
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
              } else if (e.key === 'Enter' && results[idx]) go(`/exhibits/${results[idx].slug}`)
              else if (e.key === 'Escape') onClose()
            }}
          />
          {q && (
            <button
              className="srch-clear"
              onClick={() => {
                setQ('')
                input.current?.focus()
              }}
            >
              {t.search.clear}
            </button>
          )}
          <kbd className="kbd mono srch-esc" onClick={onClose}>
            Esc
          </kbd>
          <button className="icon-btn sm srch-close" onClick={onClose} aria-label={t.nav.close}>
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="srch-body">
          {!q.trim() && (
            <>
              <p className="srch-label mono">{t.search.rooms}</p>
              <div className="srch-rooms">
                {halls.map((h) => (
                  <button
                    key={h.slug}
                    className="srch-room"
                    style={{ '--a': h.accent } as CSSProperties}
                    onClick={() => go(`/explore?hall=${h.slug}`)}
                  >
                    <span className="dot" style={{ background: h.accent }} />
                    {tr(h.name)}
                  </button>
                ))}
              </div>
            </>
          )}

          <p className="srch-label mono" aria-live="polite">
            <span>{q.trim() ? (results.length === 1 ? t.search.result1 : fmt(t.search.results, { n: results.length })) : t.search.suggestions}</span>
          </p>

          {results.length === 0 ? (
            <div className="srch-empty">
              <b>{fmt(t.search.empty, { q: q.trim() })}</b>
              <span>{t.search.tryLabel}</span>
              <div className="srch-tries">
                {t.search.tries.map((s) => (
                  <button key={s} className="chip-btn" onClick={() => setQ(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="srch-list" id="srch-results" role="listbox" ref={list}>
              {results.map((e, i) => {
                const hall = hallOf(e.hall)
                return (
                  <li key={e.slug} role="option" aria-selected={i === idx} id={`srch-${e.slug}`}>
                    <button
                      data-i={i}
                      tabIndex={-1}
                      className={`srch-item${i === idx ? ' on' : ''}`}
                      onMouseMove={() => idx !== i && setIdx(i)}
                      onClick={() => go(`/exhibits/${e.slug}`)}
                    >
                      <span className="srch-thumb">
                        <Media e={e} />
                      </span>
                      <span className="srch-t">
                        <b>
                          <Highlight text={tr(e.title)} q={q} />
                        </b>
                        <small>
                          <span className="dot" style={{ background: hall.accent }} />
                          {tr(hall.name)}
                        </small>
                      </span>
                      <span className={`srch-year mono${isFuture(e) ? ' f' : ''}`}>{e.year}</span>
                      <Icon name="enter" size={16} className="srch-go" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="srch-foot mono">
          <span>
            <kbd className="kbd">↑</kbd>
            <kbd className="kbd">↓</kbd> {t.search.navigate}
          </span>
          <span>
            <kbd className="kbd">↵</kbd> {t.search.open}
          </span>
          <span>
            <kbd className="kbd">Esc</kbd> {t.search.close}
          </span>
        </div>
      </div>
    </div>
  )
}

/* ────────────────────────── Shell */

function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="13" cy="13" r="11.5" fill="none" stroke="currentColor" strokeWidth="1.4" opacity=".5" />
      <circle cx="13" cy="13" r="6.5" fill="none" stroke="var(--amber)" strokeWidth="1.6" />
      <circle cx="13" cy="13" r="2.2" fill="var(--amber)" />
    </svg>
  )
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const immersive = pathname.startsWith('/3d')
  const { t, locale, setLocale } = useLocale()
  const { theme, setTheme } = useTheme()
  const sound = useAmbient()
  const mac = useIsMac()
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
    if (immersive) return
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch((s) => !s)
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setSearch(true)
      } else if (e.key === 'Escape') {
        setSearch(false)
        setMenu(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [immersive])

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
      <a href="#main" className="skip">
        {t.skip}
      </a>
      <header className={`hdr${scrolled ? ' scrolled' : ''}`}>
        <div className="wrap hdr-in">
          <Link href="/" className="logo" aria-label={t.brand}>
            <Logo />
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
              <kbd className="kbd mono hdr-kbd">{mac ? '⌘ K' : 'Ctrl K'}</kbd>
            </button>
            <ThemeButton />
            <span className="hide-sm">
              <SoundButton />
            </span>
            <LangMenu />
            <button className="icon-btn burger" onClick={() => setMenu(true)} aria-label={t.nav.menu} aria-expanded={menu}>
              <Icon name="menu" size={20} />
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="mm" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
          <div className="wrap mm-in">
            <div className="mm-top">
              <span className="logo">
                <Logo />
                <span>
                  Mémoire <b className="mono">2046</b>
                </span>
              </span>
              <button className="icon-btn" onClick={() => setMenu(false)} aria-label={t.nav.close}>
                <Icon name="close" size={20} />
              </button>
            </div>
            <nav className="mm-links">
              {links.map((l, i) => (
                <Link
                  key={l.href}
                  href={l.href}
                  style={{ animationDelay: `${i * 60}ms` }}
                  aria-current={active(l.href) ? 'page' : undefined}
                >
                  {l.accent && <Icon name="cube" size={24} />}
                  {l.label}
                </Link>
              ))}
              <button
                style={{ animationDelay: '240ms' }}
                onClick={() => {
                  setMenu(false)
                  setSearch(true)
                }}
              >
                <Icon name="search" size={24} />
                {t.search.label}
              </button>
            </nav>

            <div className="mm-foot">
              <div>
                <p className="mm-label mono">{t.lang}</p>
                <div className="mm-row">
                  <div className="seg" role="radiogroup" aria-label={t.lang}>
                    {LOCALES.map((l) => (
                      <button
                        key={l.code}
                        role="radio"
                        aria-checked={l.code === locale}
                        className={l.code === locale ? 'on' : ''}
                        lang={l.code}
                        onClick={() => setLocale(l.code)}
                      >
                        {l.native}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <p className="mm-label mono">{t.theme.label}</p>
                <div className="mm-row">
                  <div className="seg" role="radiogroup" aria-label={t.theme.label}>
                    {(['dark', 'light'] as const).map((m) => (
                      <button key={m} role="radio" aria-checked={theme === m} className={theme === m ? 'on' : ''} onClick={() => setTheme(m)}>
                        <Fragment>{m === 'dark' ? t.theme.dark : t.theme.light}</Fragment>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button className="btn ghost" onClick={sound.toggle} aria-pressed={sound.on}>
                {sound.on ? (
                  <span className="eq" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  <Icon name="music" size={18} />
                )}
                {sound.on ? t.sound.on : t.sound.off}
              </button>
            </div>
          </div>
        </div>
      )}

      <main id="main">{children}</main>

      <footer className="ftr">
        <div className="wrap ftr-grid">
          <div className="ftr-brand">
            <Link href="/" className="logo">
              <Logo size={24} />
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
