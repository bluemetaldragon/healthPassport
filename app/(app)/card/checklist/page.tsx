import type { Metadata } from 'next'
import { TripChecklist } from '@/components/travel/trip-checklist'

export const metadata: Metadata = {
  title: 'Trip checklist',
  description:
    'Before Maya Chen’s trip to Japan: days of supply against trip length, vaccines, insurance cover and a link to the official medicine rules page.',
}

export default function TripChecklistPage() {
  return <TripChecklist />
}
