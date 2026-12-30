'use client'

import { useId, useState } from 'react'
import { ArrowRight, CircleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AccessCodeFormProps {
  onSubmit: (code: string) => void
  error?: string | null
  onInput?: () => void
  submitLabel?: string
  hint?: string
  autoFocus?: boolean
  compact?: boolean
}

export function AccessCodeForm({
  onSubmit,
  error,
  onInput,
  submitLabel = 'Open record',
  hint,
  autoFocus = true,
  compact = false,
}: AccessCodeFormProps) {
  const inputId = useId()
  const messageId = useId()
  const [digits, setDigits] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const shownError = error ?? localError

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (digits.length !== 6) {
      setLocalError('Enter all six digits of the code.')
      return
    }
    setLocalError(null)
    onSubmit(digits)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor={inputId} className="block text-[18px] font-bold text-foreground">
        6-digit access code
      </label>
      <input
        id={inputId}
        data-autofocus={autoFocus ? 'true' : undefined}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        enterKeyHint="go"
        maxLength={6}
        value={digits}
        onChange={(event) => {
          const next = event.target.value.replace(/\D/g, '').slice(0, 6)
          setDigits(next)
          setLocalError(null)
          onInput?.()
        }}
        placeholder="000000"
        aria-invalid={shownError ? true : undefined}
        aria-describedby={shownError || hint ? messageId : undefined}
        className="mt-2 h-16 w-full rounded-2xl border-2 border-input bg-background px-4 text-center font-display text-[32px] font-bold text-foreground tabular-nums placeholder:text-muted-foreground focus:border-input focus:ring-4 focus:ring-accent/30 focus:outline-none aria-invalid:border-caution"
      />
      <div id={messageId} className="mt-2 min-h-[1.5rem]">
        {shownError ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-caution bg-caution-soft px-3 py-2 text-[18px] leading-snug font-semibold text-caution"
          >
            <CircleAlert className="mt-0.5 size-5 flex-none text-caution" aria-hidden="true" />
            {shownError}
          </p>
        ) : hint ? (
          <p className="text-[18px] leading-snug text-muted-foreground">{hint}</p>
        ) : null}
      </div>
      <button type="submit" className={cn('btn-primary mt-4 w-full', compact ? 'min-h-14' : 'min-h-16')} disabled={digits.length !== 6}>
        {submitLabel}
        <ArrowRight className="size-5" aria-hidden="true" />
      </button>
    </form>
  )
}
