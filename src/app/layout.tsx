import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Inter, Cairo, JetBrains_Mono, Instrument_Serif, Amiri } from 'next/font/google'
import './globals.css'
import './extras.css'
import './museum3d.css'
import { LocaleProvider } from '@/lib/i18n'
import { THEME_SCRIPT } from '@/lib/theme-script'
import { Shell } from '@/components/Shell'
import { A11y } from '@/components/A11y'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const cairo = Cairo({ subsets: ['arabic', 'latin'], variable: '--font-cairo', display: 'swap' })
const jb = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jb', display: 'swap' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif-latin', display: 'swap' })
const amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-amiri', display: 'swap' })

const description = 'Le musée des réussites de l’humanité, de 2006 à 2046 : 48 œuvres, 8 salles, en visite 3D ou en galerie.'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'Mémoire 2046', template: '%s — Mémoire 2046' },
  description,
  applicationName: 'Mémoire 2046',
  openGraph: { title: 'Mémoire 2046', description, locale: 'fr_FR', alternateLocale: ['en_US', 'ar_AR'], type: 'website', siteName: 'Mémoire 2046' },
  twitter: { card: 'summary_large_image', title: 'Mémoire 2046', description },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#07090d',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${cairo.variable} ${jb.variable} ${serif.variable} ${amiri.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <LocaleProvider>
          <Shell>
            {children}
            <A11y />
          </Shell>
        </LocaleProvider>
      </body>
    </html>
  )
}
