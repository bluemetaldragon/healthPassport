import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { VisitDetail } from '@/components/interactions/visit-detail'
import { getVisit } from '@/lib/health-data'

interface VisitPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: VisitPageProps): Promise<Metadata> {
  const { id } = await params
  const visit = getVisit(id)
  if (!visit) return { title: 'Visit not found' }
  return {
    title: visit.title,
    description: `${visit.doctor} at ${visit.place} — ${visit.dateLabel}. Summary, decisions, full transcript and linked documents.`,
  }
}

export default async function VisitPage({ params }: VisitPageProps) {
  const { id } = await params
  const visit = getVisit(id)
  if (!visit) notFound()
  return <VisitDetail visit={visit} />
}
