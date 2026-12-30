import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PrescriptionDetail } from '@/components/prescriptions/prescription-detail'
import { getPrescription } from '@/lib/health-data'

interface PrescriptionPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PrescriptionPageProps): Promise<Metadata> {
  const { id } = await params
  const prescription = getPrescription(id)
  if (!prescription) return { title: 'Prescription not found' }
  return {
    title: prescription.title,
    description: `${prescription.summary} Original image, AI-read text and confirmation controls.`,
  }
}

export default async function PrescriptionPage({ params }: PrescriptionPageProps) {
  const { id } = await params
  const prescription = getPrescription(id)
  if (!prescription) notFound()
  return <PrescriptionDetail meta={prescription} />
}
