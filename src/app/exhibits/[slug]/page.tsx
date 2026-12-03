import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { exhibits, getExhibit } from '@/data/museum'
import { ExhibitView } from '@/components/ExhibitView'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return exhibits.map((e) => ({ slug: e.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const e = getExhibit(slug)
  return { title: e ? `${e.title.fr} — Mémoire 2046` : 'Mémoire 2046', description: e?.summary.fr }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  if (!getExhibit(slug)) notFound()
  return <ExhibitView slug={slug} />
}