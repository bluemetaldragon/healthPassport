import type { Metadata } from 'next'
import { Suspense } from 'react'
import { TimelineClient, TimelineLoading } from '@/components/timeline/timeline-client'

export const metadata: Metadata = {
  title: 'Timeline',
  description: 'Lab results, doctor visits, prescriptions, scans, vaccines and trips in Maya Chen’s Health Passport.',
}

export default function TimelinePage() {
  return (
    <Suspense fallback={<TimelineLoading />}>
      <TimelineClient />
    </Suspense>
  )
}
