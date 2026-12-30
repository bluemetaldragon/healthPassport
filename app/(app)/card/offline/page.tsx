import type { Metadata } from 'next'
import { OfflineCopy } from '@/components/travel/offline-copy'

export const metadata: Metadata = {
  title: 'Offline copy',
  description:
    'What Maya Chen’s Health Passport keeps on this phone for offline use, when it was last updated, and how the app looks with no signal.',
}

export default function OfflineCopyPage() {
  return <OfflineCopy />
}
