'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'

export default function NotFound() {
  const { t } = useLocale()

  return (
    <div className="wrap page-top text-center" style={{ minHeight: '70vh' }}>
      <img
        className="nf-art"
        src="/images/ui/404-lost-memory.webp"
        alt=""
        width={1600}
        height={900}
      />

      <h1
        className="mono-title"
        style={{ fontSize: 'clamp(4rem,14vw,9rem)', lineHeight: 1.1 }}
      >
        404
      </h1>

      <h2 style={{ marginTop: 16, fontSize: '1.6rem', fontWeight: 600 }}>
        {t.notFound.title}
      </h2>

      <p style={{ marginTop: 8, color: 'var(--mute)' }}>
        {t.notFound.text}
      </p>

      <Link href="/" className="btn primary" style={{ marginTop: 28 }}>
        {t.notFound.cta}
      </Link>
    </div>
  )
}