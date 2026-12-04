'use client'

import { useCallback, useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'
import { THEME_KEY } from './theme-script'

const EVENT = 'm46:theme'

export function currentTheme(): Theme {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>('dark')

  useEffect(() => {
    setThemeState(currentTheme())
    const on = () => setThemeState(currentTheme())
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])

  const setTheme = useCallback((t: Theme) => {
    const root = document.documentElement
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('a11y-calm')
    if (!calm) {
      root.classList.add('theme-anim')
      window.setTimeout(() => root.classList.remove('theme-anim'), 520)
    }
    root.dataset.theme = t
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#f5f2ec' : '#07090d')
    try {
      localStorage.setItem(THEME_KEY, t)
    } catch {}
    window.dispatchEvent(new Event(EVENT))
  }, [])

  const toggle = useCallback(() => setTheme(currentTheme() === 'dark' ? 'light' : 'dark'), [setTheme])

  return { theme, setTheme, toggle }
}
