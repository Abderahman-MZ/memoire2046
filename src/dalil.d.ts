// <dalil-assistant>, the offline guide's Web Component (public/dalil/dalil.js).
import type { DetailedHTMLProps, HTMLAttributes } from 'react'

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'dalil-assistant': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        theme?: 'dark'
        'heading-level'?: string
        room?: string
        'manifest-url'?: string
      }
    }
  }
}
