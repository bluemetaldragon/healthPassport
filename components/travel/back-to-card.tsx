import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackToCard() {
  return (
    <Link href="/card" className="link-accent inline-flex min-h-12 items-center gap-2">
      <ArrowLeft className="size-5 flex-none" aria-hidden="true" />
      Emergency
    </Link>
  )
}
