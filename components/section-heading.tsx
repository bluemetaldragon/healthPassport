import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  icon: LucideIcon
  title: string
  meta?: string
  action?: React.ReactNode
  id?: string
  className?: string
  size?: 'md' | 'sm'
}

export function SectionHeading({ icon: Icon, title, meta, action, id, className, size = 'md' }: SectionHeadingProps) {
  return (
    <div className={cn('mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3', className)}>
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'grid flex-none place-items-center rounded-[12px] bg-safe-soft text-primary',
            size === 'md' ? 'size-11' : 'size-10',
          )}
          aria-hidden="true"
        >
          <Icon className={size === 'md' ? 'size-6' : 'size-5'} strokeWidth={2.1} />
        </span>
        <div>
          <h2
            id={id}
            className={cn(
              'font-display leading-tight font-bold text-primary',
              size === 'md' ? 'text-[23px] sm:text-[25px]' : 'text-[20px]',
            )}
          >
            {title}
          </h2>
          {meta ? <p className="mt-1 text-[18px] leading-snug text-muted-foreground">{meta}</p> : null}
        </div>
      </div>
      {action ? <div className="flex-none pl-[56px] sm:pt-1 sm:pl-0">{action}</div> : null}
    </div>
  )
}
