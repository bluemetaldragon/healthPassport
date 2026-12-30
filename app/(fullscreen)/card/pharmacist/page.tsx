import type { Metadata } from 'next'
import { PharmacistScreen } from '@/components/travel/pharmacist-screen'

export const metadata: Metadata = {
  title: 'Show a pharmacist',
  description:
    'Full-screen list of Maya Chen’s current medicines in Japanese, with the original names alongside, made to show at a pharmacy counter.',
}

export default function PharmacistPage() {
  return <PharmacistScreen />
}
