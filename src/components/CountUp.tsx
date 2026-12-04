'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * A number that races from `from` up to `to` the first time it scrolls into view.
 * Renders the final value on the server (and for reduced-motion users), so the
 * figure is always correct without JavaScript.
 */
export function CountUp({ to, from = 1, duration = 1200, className }: { to: number; from?: number; duration?: number; className?: string }) {
  const [n, setN] = useState(to)
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const calm =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('a11y-calm')
    if (calm) return
    setN(from)
    let raf = 0
    const run = () => {
      const t0 = performance.now()
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration)
        const eased = 1 - Math.pow(2, -10 * p) // easeOutExpo: very fast, then settles
        setN(Math.round(from + (to - from) * (p === 1 ? 1 : eased)))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect()
          run()
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to, from, duration])

  return (
    <span ref={ref} className={className} aria-label={String(to)}>
      <span aria-hidden="true">{n}</span>
    </span>
  )
}
