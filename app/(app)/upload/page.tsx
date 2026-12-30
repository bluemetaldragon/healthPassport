import type { Metadata } from 'next'
import { UploadClient } from '@/components/upload/upload-client'

export const metadata: Metadata = {
  title: 'Upload & review',
  description:
    'Compare an uploaded document with the fields drafted by AI. Uncertain fields are marked and nothing joins the record until Maya confirms it.',
}

export default function UploadPage() {
  return <UploadClient />
}
