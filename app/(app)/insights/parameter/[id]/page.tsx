import type { Metadata } from 'next'
import { ParameterDetail } from '@/components/insights/parameter-detail'
import { PARAMETER_BY_ID } from '@/lib/parameters'

interface ParameterPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: ParameterPageProps): Promise<Metadata> {
  const { id } = await params
  const parameter = PARAMETER_BY_ID[id]
  if (!parameter) return { title: 'Parameter not found' }
  return {
    title: `${parameter.name} — tracked parameter`,
    description: `${parameter.name} results in Maya Chen’s Health Passport: ${parameter.about} Charts, lab-specific reference ranges and links to the original reports.`,
  }
}

export default async function ParameterPage({ params }: ParameterPageProps) {
  const { id } = await params
  return <ParameterDetail parameterId={id} />
}
