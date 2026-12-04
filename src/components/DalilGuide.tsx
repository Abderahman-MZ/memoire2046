'use client'

/**
 * Dalil, the museum's offline guide (a separate Web Component, built in the
 * frugal-ai-defis project and copied into public/dalil/).
 *
 * - A « Guide » button on every page opens it in a side panel.
 * - The script (≈40 KB gzip) loads only on first open; Dalil then keeps the
 *   exhibit cards in IndexedDB and answers without a connection.
 * - The room follows the page: on an exhibit page, or /explore?hall=…, Dalil
 *   answers from that room first.
 * - « Demander au guide » on an exhibit page dispatches ASK_GUIDE_EVENT; the
 *   guide opens on that exhibit's card (id = slug + language).
 * - The museum's language and accessibility choices are passed on.
 */
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '@/lib/i18n'
import { useTheme } from '@/lib/theme'
import { getExhibit, halls } from '@/data/museum'
import { Icon } from './Icon'

export const ASK_GUIDE_EVENT = 'm46:ask-guide'
export type AskGuideDetail = { slug: string }

/** Open the guide on an exhibit (from anywhere in the app). */
export function askGuide(slug: string) {
  window.dispatchEvent(new CustomEvent<AskGuideDetail>(ASK_GUIDE_EVENT, { detail: { slug } }))
}

const SCRIPT = '/dalil/dalil.js'
const MANIFEST = '/dalil/knowledge/manifest.json'

type Status = 'idle' | 'loading' | 'ready' | 'error'

/** The parts of <dalil-assistant> the museum uses (see Dalil's docs/INTEGRATION.md). */
interface DalilElement extends HTMLElement {
  show(docId: string): Promise<boolean>
  ask(question: string): Promise<void>
  store: {
    setContrast(c: 'high' | null): void
    setTextSize(s: 'normal' | 'large'): void
  } | null
}

let scriptPromise: Promise<void> | null = null

function loadScript(): Promise<void> {
  if (customElements.get('dalil-assistant')) return Promise.resolve()
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SCRIPT
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => {
      s.remove()
      scriptPromise = null
      reject(new Error('dalil.js failed to load'))
    }
    document.head.append(s)
  })
  return scriptPromise.then(() => customElements.whenDefined('dalil-assistant')).then(() => undefined)
}

/** The museum room for the current page, or null for the whole museum. */
function roomOf(pathname: string): string | null {
  const m = pathname.match(/^\/exhibits\/([^/]+)/)
  if (m) return getExhibit(decodeURIComponent(m[1]))?.hall ?? null
  if (pathname.startsWith('/explore')) {
    const hall = new URLSearchParams(window.location.search).get('hall')
    return halls.some((h) => h.slug === hall) ? hall : null
  }
  return null
}

export function DalilGuide() {
  const { t, locale, tr } = useLocale()
  const { theme } = useTheme()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [room, setRoom] = useState<string | null>(null)
  const el = useRef<DalilElement | null>(null)
  const fab = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const pending = useRef<string | null>(null)
  const applied = useRef<{ contrast?: boolean; large?: boolean }>({})

  const start = useCallback(() => {
    setMounted(true)
    setStatus('loading')
    loadScript().then(
      () => setStatus('ready'),
      () => setStatus('error'),
    )
  }, [])

  const openGuide = useCallback(() => {
    setOpen(true)
    if (status === 'idle' || status === 'error') start()
  }, [status, start])

  const close = useCallback(() => {
    setOpen(false)
    fab.current?.focus()
  }, [])

  // The room follows the page.
  useEffect(() => setRoom(roomOf(pathname)), [pathname])

  // « Demander au guide » from an exhibit page.
  useEffect(() => {
    const onAsk = (e: Event) => {
      const { slug } = (e as CustomEvent<AskGuideDetail>).detail
      pending.current = slug
      setRoom(getExhibit(slug)?.hall ?? null)
      openGuide()
    }
    window.addEventListener(ASK_GUIDE_EVENT, onAsk)
    return () => window.removeEventListener(ASK_GUIDE_EVENT, onAsk)
  }, [openGuide])

  // Once Dalil is ready, open the card the visitor asked for.
  useEffect(() => {
    const slug = pending.current
    const dalil = el.current
    if (status !== 'ready' || !open || !slug || !dalil) return
    pending.current = null
    const exhibit = getExhibit(slug)
    void dalil.show(`${slug}-${locale}`).then((shown) => {
      if (!shown && exhibit) void dalil.ask(tr(exhibit.title))
    })
  }, [status, open, locale, tr])

  // The museum's accessibility choices lead (only re-applied when they change).
  useEffect(() => {
    if (status !== 'ready') return
    const apply = () => {
      const store = el.current?.store
      if (!store) return
      const cl = document.documentElement.classList
      const contrast = cl.contains('a11y-contrast')
      const large = cl.contains('a11y-large')
      if (applied.current.contrast !== contrast) store.setContrast(contrast ? 'high' : null)
      if (applied.current.large !== large) store.setTextSize(large ? 'large' : 'normal')
      applied.current = { contrast, large }
    }
    apply()
    const obs = new MutationObserver(apply)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [status])

  // Escape closes; focus goes into the panel when it opens.
  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  return (
    <>
      <button
        ref={fab}
        className={`dl-fab${open ? ' on' : ''}`}
        onClick={() => (open ? close() : openGuide())}
        aria-expanded={open}
        aria-controls="dalil-panel"
      >
        <Icon name="guide" size={18} />
        <span>{t.guide.open}</span>
      </button>

      {mounted && (
        <div
          id="dalil-panel"
          ref={panel}
          className="dl-panel"
          role="dialog"
          aria-modal="false"
          aria-label={t.guide.title}
          tabIndex={-1}
          hidden={!open}
        >
          <div className="dl-head">
            <span className="mono">{t.guide.title}</span>
            <button className="icon-btn sm" onClick={close} aria-label={t.guide.close}>
              <Icon name="close" size={16} />
            </button>
          </div>

          {status === 'loading' && (
            <p className="dl-state" role="status">
              <span className="dl-spin" aria-hidden="true" />
              {t.guide.loading}
            </p>
          )}
          {status === 'error' && (
            <div className="dl-state" role="alert">
              <p>{t.guide.error}</p>
              <button className="btn ghost sm" onClick={start}>
                {t.guide.retry}
              </button>
            </div>
          )}
          {status === 'ready' && (
            <dalil-assistant
              ref={(node: HTMLElement | null) => {
                el.current = node as DalilElement | null
              }}
              className="dl-el"
              theme={theme === 'dark' ? 'dark' : undefined}
              heading-level="2"
              lang={locale}
              room={room ?? undefined}
              manifest-url={MANIFEST}
            />
          )}
        </div>
      )}
    </>
  )
}
