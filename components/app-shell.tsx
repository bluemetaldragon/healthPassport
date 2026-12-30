'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShieldCheck, Upload } from 'lucide-react'
import { BottomNav } from '@/components/bottom-nav'
import { LiveOfflineBanner } from '@/components/travel/offline-banner'
import { Wordmark } from '@/components/wordmark'
import { cn } from '@/lib/utils'

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const onUpload = pathname === '/upload'

  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[140] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-3 focus:text-[18px] focus:font-bold focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <div className="sticky top-0 z-40">
        <header className="bg-primary text-primary-foreground">
          <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:min-h-[72px] sm:px-6 lg:px-8">
            <Wordmark tone="light" subtitle="Maya Chen · Travel record" />

            <div className="flex items-center gap-2">
              <Link
                href="/emergency"
                className="hidden min-h-12 items-center gap-2 rounded-xl border-2 border-primary-foreground px-4 text-[18px] font-bold text-primary-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary md:inline-flex"
              >
                <ShieldCheck className="size-5" aria-hidden="true" />
                Emergency page
              </Link>
              <Link
                href="/upload"
                aria-current={onUpload ? 'page' : undefined}
                className={cn('btn-primary', onUpload && 'underline')}
              >
                <Upload className="size-5" aria-hidden="true" />
                <span>Upload</span>
                <span className="hidden sm:inline">document</span>
              </Link>
            </div>
          </div>
        </header>
        <LiveOfflineBanner />
      </div>

      <main
        id="main-content"
        className="mx-auto w-full max-w-5xl px-4 pt-6 pb-48 sm:px-6 sm:pt-8 sm:pb-40 lg:px-8"
      >
        {children}
      </main>

      <BottomNav />
    </div>
  )
}
