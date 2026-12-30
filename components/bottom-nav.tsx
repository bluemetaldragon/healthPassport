'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookUser, ChartLine, HeartPulse, History, Stethoscope } from 'lucide-react'
import { cn } from '@/lib/utils'

const TABS = [
  { href: '/', label: 'Summary', icon: BookUser },
  { href: '/timeline', label: 'Timeline', icon: History },
  { href: '/interactions', label: 'Interactions', icon: Stethoscope },
  { href: '/insights', label: 'Insights', icon: ChartLine },
  { href: '/card', label: 'Emergency', icon: HeartPulse },
] as const

function activeTabFor(pathname: string) {
  if (pathname === '/') return '/'
  if (pathname.startsWith('/timeline') || pathname.startsWith('/prescriptions')) return '/timeline'
  if (pathname.startsWith('/interactions')) return '/interactions'
  if (pathname.startsWith('/insights')) return '/insights'
  if (pathname.startsWith('/card')) return '/card'
  return null
}

export function BottomNav() {
  const pathname = usePathname()
  const activeTab = activeTabFor(pathname)

  return (
    <nav aria-label="Primary navigation" className="fixed inset-x-0 bottom-0 z-50 sm:px-4 sm:pb-4">
      <div className="mx-auto max-w-[560px] sm:rounded-[26px] sm:border sm:border-border sm:bg-card">
        <ul className="safe-bottom grid grid-cols-6 gap-1 rounded-t-[22px] border-t border-border bg-card px-2 pt-2 sm:grid-cols-5 sm:rounded-[26px] sm:border-0 sm:py-2">
          {TABS.map((tab, index) => {
            const active = activeTab === tab.href
            const Icon = tab.icon
            return (
              <li key={tab.href} className={cn('min-w-0', index < 3 ? 'col-span-2' : 'col-span-3', 'sm:col-span-1')}>
                <Link
                  href={tab.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[16px] px-1 py-2 text-center text-[16px] leading-tight font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                    active
                      ? 'bg-primary font-bold text-primary-foreground'
                      : 'text-foreground hover:underline',
                  )}
                >
                  <Icon className="size-6 flex-none" strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
                  <span>{tab.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
