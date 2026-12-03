'use client'

import { useId } from 'react'
import { makeArt } from '@/data/art'

export function Art({ slug, accent, className = '' }: { slug: string; accent: string; className?: string }) {
  const id = useId().replace(/:/g, '')
  const { shapes } = makeArt(slug)
  return (
    <svg className={`art ${className}`} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b0f15" />
          <stop offset="1" stopColor="#151c27" />
        </linearGradient>
        <radialGradient id={`r${id}`}>
          <stop offset="0" stopColor={accent} stopOpacity=".85" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="160" height="100" fill={`url(#g${id})`} />
      {shapes.map((s, i) =>
        s.k === 0 ? (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={`url(#r${id})`} opacity={s.o} />
        ) : s.k === 1 ? (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="none" stroke={accent} strokeWidth=".35" opacity={s.o} />
        ) : (
          <line key={i} x1={s.x - s.r} y1={s.y} x2={s.x + s.r} y2={s.y + s.r * 0.4} stroke={accent} strokeWidth=".25" opacity={s.o} />
        ),
      )}
    </svg>
  )
}