export type Locale = 'fr' | 'en' | 'ar'
export type Tri = Record<Locale, string>

export const L = (fr: string, en: string, ar: string): Tri => ({ fr, en, ar })

export const fmt = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))