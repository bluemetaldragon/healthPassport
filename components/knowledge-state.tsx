import { CircleCheck, CircleHelp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface KnowledgeStateProps {
  variant: 'none' | 'unfilled'
  label?: string
  description?: string
  className?: string
}

export function KnowledgeState({ variant, label, description, className }: KnowledgeStateProps) {
  if (variant === 'none') {
    return (
      <div
        className={cn(
          'flex items-start gap-3 rounded-2xl border border-border bg-background px-4 py-4',
          className,
        )}
      >
        <span className="mt-0.5 grid size-8 flex-none place-items-center rounded-full bg-safe-soft text-primary">
          <CircleCheck className="size-5" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <div>
          <p className="text-[18px] leading-snug font-bold text-primary">{label ?? 'None known'}</p>
          <p className="mt-1 text-[18px] leading-relaxed text-foreground">
            {description ?? 'Asked and recorded as none.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl border-2 border-caution bg-caution-soft px-4 py-4',
        className,
      )}
    >
      <span className="mt-0.5 grid size-8 flex-none place-items-center rounded-full border-2 border-caution bg-background text-caution">
        <CircleHelp className="size-5" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <div>
        <p className="text-[18px] leading-snug font-bold text-caution">{label ?? 'Not filled in'}</p>
        <p className="mt-1 text-[18px] leading-relaxed text-caution">
          {description ?? 'No information has been recorded here yet.'}
        </p>
      </div>
    </div>
  )
}
