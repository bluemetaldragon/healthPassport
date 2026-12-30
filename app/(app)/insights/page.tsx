import type { Metadata } from 'next'
import { InsightsClient } from '@/components/insights/insights-client'

export const metadata: Metadata = {
  title: 'Insights',
  description:
    'HbA1c trends, reference-range flags, possible medicine overlaps, missing items and questions for the doctor — with links to the data behind each insight.',
}

export default function InsightsPage() {
  return <InsightsClient />
}
