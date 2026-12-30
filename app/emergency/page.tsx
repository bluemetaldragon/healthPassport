import type { Metadata } from 'next'
import { Suspense } from 'react'
import { EmergencyClient } from '@/components/emergency/emergency-client'

export const metadata: Metadata = {
  title: 'Emergency summary',
  description:
    'Public emergency summary for Maya Chen: severe allergies, critical medicines, implants, key conditions, emergency contact and blood group. No sign-in required.',
  robots: { index: false, follow: false },
}

function EmergencyFallback() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="h-6 w-40 animate-pulse rounded-full bg-secondary" />
        <div className="mt-5 h-12 w-60 animate-pulse rounded-2xl bg-secondary" />
        <div className="mt-6 h-48 animate-pulse rounded-[26px] bg-card" />
        <div className="mt-4 h-64 animate-pulse rounded-[26px] bg-card" />
      </div>
    </div>
  )
}

export default function EmergencyPage() {
  return (
    <Suspense fallback={<EmergencyFallback />}>
      <EmergencyClient />
    </Suspense>
  )
}
