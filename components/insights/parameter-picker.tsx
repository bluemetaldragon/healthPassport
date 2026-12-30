'use client'

import { useMemo, useState } from 'react'
import { Check, Plus, Search } from 'lucide-react'
import { useHealthPassport } from '@/components/health-passport-provider'
import { groupedParameterSearch } from '@/lib/parameters'
import { cn } from '@/lib/utils'

interface ParameterPickerProps {
  trackedIds: string[]
  onToggle: (id: string) => void
}

export function ParameterPicker({ trackedIds, onToggle }: ParameterPickerProps) {
  const { results } = useHealthPassport()
  const [query, setQuery] = useState('')
  const groups = useMemo(() => groupedParameterSearch(results, query), [results, query])
  const total = groups.reduce((count, group) => count + group.items.length, 0)

  return (
    <div>
      <label htmlFor="parameter-search" className="text-[16px] leading-snug font-bold text-foreground">
        Search parameters
      </label>
      <div className="relative mt-1.5">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="parameter-search"
          data-autofocus
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="e.g. leukocytes, A1c or cholesterol"
          className="h-12 w-full rounded-xl border-2 border-input bg-background pr-3 pl-11 text-[18px] font-semibold text-foreground focus:border-input focus:ring-4 focus:ring-accent/30 focus:outline-none"
        />
      </div>
      <p className="mt-2 text-[16px] leading-snug text-muted-foreground" aria-live="polite">
        {query.trim()
          ? `${total} ${total === 1 ? 'parameter matches' : 'parameters match'} “${query.trim()}”`
          : `${total} parameters found in your uploaded reports`}
      </p>

      {groups.length === 0 ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-border bg-background px-5 py-8 text-center">
          <p className="font-display text-[20px] font-bold text-primary">No matching parameter</p>
          <p className="mt-2 text-[18px] leading-relaxed text-muted-foreground">
            Try another name, for example “leukocytes” for WBC count or “A1c” for HbA1c.
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-5">
          {groups.map(({ group, items }) => (
            <section key={group} aria-labelledby={`picker-${group.replace(/\s+/g, '-').toLowerCase()}`}>
              <h3
                id={`picker-${group.replace(/\s+/g, '-').toLowerCase()}`}
                className="text-[16px] leading-snug font-bold text-muted-foreground"
              >
                {group}
              </h3>
              <ul className="mt-1.5 divide-y divide-border border-y border-border">
                {items.map(({ parameter, count }) => {
                  const pinned = trackedIds.includes(parameter.id)
                  return (
                    <li key={parameter.id}>
                      <button
                        type="button"
                        aria-pressed={pinned}
                        onClick={() => onToggle(parameter.id)}
                        className="flex min-h-[64px] w-full items-center justify-between gap-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="min-w-0">
                          <span className="block text-[18px] leading-tight font-bold text-foreground">
                            {parameter.name}
                          </span>
                          <span className="mt-0.5 block text-[16px] leading-snug text-muted-foreground">
                            {count} {count === 1 ? 'result' : 'results'} · {parameter.unit}
                          </span>
                        </span>
                        <span
                          className={cn(
                            'inline-flex flex-none items-center gap-1.5 rounded-full border px-3 py-1.5 text-[16px] leading-tight font-bold',
                            pinned
                              ? 'border-primary bg-safe-soft text-primary'
                              : 'border-2 border-input bg-background text-foreground',
                          )}
                        >
                          {pinned ? (
                            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                          ) : (
                            <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
                          )}
                          {pinned ? 'Pinned' : 'Add'}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
