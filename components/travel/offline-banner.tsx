'use client'

import { useSyncExternalStore } from 'react'
import { WifiOff } from 'lucide-react'
import { OFFLINE_COPY } from '@/lib/travel-tools'
import { cn } from '@/lib/utils'

function subscribeToConnectivity(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

function getIsOnline() {
  return navigator.onLine
}

export function useIsOnline() {
  return useSyncExternalStore(subscribeToConnectivity, getIsOnline, () => true)
}

export function OfflineBanner({ className }: { className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-2.5 bg-caution-strong px-4 py-3 text-[18px] leading-snug font-semibold text-caution sm:px-6',
        className,
      )}
    >
      <WifiOff className="mt-0.5 size-5 flex-none" aria-hidden="true" />
      <p>
        No signal. You are seeing your saved copy from{' '}
        <span className="whitespace-nowrap">{OFFLINE_COPY.lastUpdatedShort}</span>.
      </p>
    </div>
  )
}

export function LiveOfflineBanner() {
  const isOnline = useIsOnline()
  return isOnline ? null : <OfflineBanner />
}
