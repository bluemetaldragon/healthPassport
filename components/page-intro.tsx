import { cn } from '@/lib/utils'

interface PageIntroProps {
  kicker: string
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}

export function PageIntro({ kicker, title, description, actions, className }: PageIntroProps) {
  return (
    <header className={cn('mb-7 sm:mb-9', className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="mb-2 text-[18px] leading-snug font-bold text-primary">{kicker}</p>
          <h1 className="font-display text-[34px] leading-[1.1] font-bold text-balance text-primary sm:text-[44px]">
            {title}
          </h1>
          {description ? (
            <p className="mt-3 max-w-xl text-[19px] leading-relaxed text-pretty text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  )
}
