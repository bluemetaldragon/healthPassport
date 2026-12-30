import type { Metadata } from 'next'
import { InteractionsList } from '@/components/interactions/interactions-list'

export const metadata: Metadata = {
  title: 'Interactions',
  description:
    'Doctor visits in Maya Chen’s Health Passport — what was discussed, what was decided, the full uploaded transcript and linked documents with their status.',
}

export default function InteractionsPage() {
  return <InteractionsList />
}
