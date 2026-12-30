import type { Metadata } from 'next'
import { CardClient } from '@/components/card/card-client'

export const metadata: Metadata = {
  title: 'Emergency card',
  description:
    'Maya Chen’s printable emergency wallet card with QR code, privacy choices, 48-hour access code and a log of who opened her record.',
}

export default function CardPage() {
  return <CardClient />
}
