import Link from 'next/link'
import { cn } from '@/lib/utils'

interface SealMarkProps {
  className?: string
  tone?: 'dark' | 'light'
}

export function SealMark({ className, tone = 'dark' }: SealMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-11 flex-none place-items-center rounded-[12px] font-display text-[18px] font-bold',
        tone === 'light' ? 'bg-background text-primary' : 'bg-primary text-primary-foreground',
        className,
      )}
    >
      HP
    </span>
  )
}

interface WordmarkProps {
  href?: string
  subtitle?: string
  tone?: 'dark' | 'light'
  className?: string
  markClassName?: string
  compact?: boolean
}

export function Wordmark({
  href = '/',
  subtitle,
  tone = 'dark',
  className,
  markClassName,
  compact = false,
}: WordmarkProps) {
  const content = (
    <>
      <SealMark className={markClassName} tone={tone} />
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            'font-display leading-tight font-bold whitespace-nowrap',
            compact ? 'text-[18px] sm:text-[19px]' : 'text-[18px] sm:text-[20px]',
            tone === 'light' ? 'text-primary-foreground' : 'text-primary',
          )}
        >
          Health Passport
        </span>
        {subtitle ? (
          <span
            className={cn(
              'mt-0.5 hidden text-[16px] leading-snug font-semibold sm:block',
              tone === 'light' ? 'text-primary-foreground' : 'text-muted-foreground',
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </>
  )

  if (!href) {
    return <div className={cn('flex items-center gap-3', className)}>{content}</div>
  }

  return (
    <Link
      href={href}
      aria-label="Health Passport home"
      className={cn(
        'flex min-h-12 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        tone === 'light' ? 'focus-visible:ring-offset-primary' : 'focus-visible:ring-offset-background',
        className,
      )}
    >
      {content}
    </Link>
  )
}
