import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type StatusTone = 'danger' | 'ok' | 'caution' | 'neutral'

const TONE_CLASSES: Record<StatusTone, string> = {
  danger: 'border-2 border-destructive bg-background text-destructive',
  ok: 'border border-primary bg-safe-soft text-primary',
  caution: 'border border-caution bg-caution-strong text-caution',
  neutral: 'border border-border bg-background text-foreground',
}

interface StatusPillProps {
  tone?: StatusTone
  icon?: LucideIcon
  children: React.ReactNode
  className?: string
  size?: 'sm' | 'md'
}

export function StatusPill({ tone = 'neutral', icon: Icon, children, className, size = 'sm' }: StatusPillProps) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1.5 text-[16px] leading-tight font-bold',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {Icon ? <Icon className={size === 'sm' ? 'size-4 flex-none' : 'size-5 flex-none'} strokeWidth={2.4} aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
