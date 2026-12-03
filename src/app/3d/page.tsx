'use client'

import dynamic from 'next/dynamic'

const Museum3D = dynamic(() => import('@/components/Museum3D'), {
  ssr: false,
  loading: () => <div className="m3d-loading"><span className="spinner" /></div>,
})

export default function Page() {
  return <Museum3D />
}