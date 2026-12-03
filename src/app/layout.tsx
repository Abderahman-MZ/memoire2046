import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Inter, Cairo, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import './extras.css'
import { LocaleProvider } from '@/lib/i18n'
import { Shell } from '@/components/Shell'
import { A11y } from '@/components/A11y'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const cairo = Cairo({ subsets: ['arabic', 'latin'], variable: '--font-cairo', display: 'swap' })
const jb = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jb', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'Mémoire 2046',
  description: 'Le musée des réussites de l’humanité, de 2006 à 2046.',
  openGraph: { title: 'Mémoire 2046', description: 'Le musée des réussites de l’humanité, de 2006 à 2046.', locale: 'fr_FR', type: 'website' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${cairo.variable} ${jb.variable}`} suppressHydrationWarning>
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