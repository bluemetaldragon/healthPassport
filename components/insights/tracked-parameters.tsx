'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChartLine,
  Check,
  Clock,
  Pin,
  PinOff,
  Plus,
} from 'lucide-react'
import { Modal } from '@/components/modal'
import { SectionHeading } from '@/components/section-heading'
import { useHealthPassport } from '@/components/health-passport-provider'
import { PARAMETER_BY_ID, isConfirmed, resultsForParameter } from '@/lib/parameters'
import { ParameterSparkline, ResultStatusPill, ResultValue, changeSummary, formatResultText } from './parameter-bits'
import { ParameterPicker } from './parameter-picker'

export function TrackedParameters() {
  const {
    results,
    trackedParameterIds,
    moveParameter,
    unpinParameter,
    pinParameter,
  } = useHealthPassport()
  const [pickerOpen, setPickerOpen] = useState(false)

  const cards = useMemo(
    () =>
      trackedParameterIds.map((id) => {
        const parameter = PARAMETER_BY_ID[id]
        const all = parameter ? resultsForParameter(results, id) : []
        const charted = all.filter(isConfirmed)
        const latest = charted[charted.length - 1]
        const previous = charted[charted.length - 2]
        return {
          id,
          parameter,
          all,
          charted,
          latest,
          previous,
          waitingCount: all.length - charted.length,
          change: latest && previous ? changeSummary(latest, previous) : null,
        }
      }),
    [results, trackedParameterIds],
  )

  return (
    <section
      id="tracked"
      aria-labelledby="tracked-heading"
      className="scroll-mt-24 rounded-[26px] border border-border bg-card p-5 sm:p-6"
    >
      <SectionHeading
        icon={ChartLine}
        title="My tracked parameters"
        id="tracked-heading"
        meta={`${trackedParameterIds.length} pinned by you · tap a card for its full history`}
        action={
          <button type="button" onClick={() => setPickerOpen(true)} className="btn-primary">
            <Plus className="size-5" strokeWidth={2.6} aria-hidden="true" />
            Add parameter
          </button>
        }
      />

      {cards.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-border bg-background px-5 py-8 text-center">
          <p className="font-display text-[22px] font-bold text-primary">No tracked parameters yet</p>
          <p className="mx-auto mt-2 max-w-md text-[18px] leading-relaxed text-muted-foreground">
            Add a parameter to follow its results over time. Every value links back to the original report.
          </p>
          <button type="button" onClick={() => setPickerOpen(true)} className="btn-primary mt-4">
            <Plus className="size-5" strokeWidth={2.6} aria-hidden="true" />
            Add parameter
          </button>
        </div>
      ) : (
        <ul className="grid gap-4">
          {cards.map(({ id, parameter, all, charted, latest, previous, waitingCount, change }, index) => {
            if (!parameter) return null
            return (
              <li key={id}>
                <article className="relative rounded-[24px] border border-border bg-background p-4 transition-colors focus-within:border-foreground hover:border-foreground sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[16px] leading-snug font-bold text-muted-foreground">{parameter.group}</p>
                      <h3 className="mt-0.5 font-display text-[25px] leading-tight font-bold">
                        <Link
                          href={`/insights/parameter/${id}`}
                          className="text-primary underline-offset-4 after:absolute after:inset-0 after:rounded-[24px] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {parameter.name}
                        </Link>
                      </h3>
                      <p className="mt-1 text-[16px] leading-snug font-semibold text-muted-foreground">
                        {latest ? `Latest confirmed · ${latest.dateLabel}` : 'No confirmed results yet'}
                      </p>
                    </div>

                    <div className="relative z-10 flex flex-none items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveParameter(id, -1)}
                        disabled={index === 0}
                        aria-label={`Move ${parameter.name} up`}
                        title="Move up"
                        className="grid size-11 place-items-center rounded-full border-2 border-input bg-card text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ArrowUp className="size-5" strokeWidth={2.6} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveParameter(id, 1)}
                        disabled={index === cards.length - 1}
                        aria-label={`Move ${parameter.name} down`}
                        title="Move down"
                        className="grid size-11 place-items-center rounded-full border-2 border-input bg-card text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ArrowDown className="size-5" strokeWidth={2.6} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => unpinParameter(id)}
                        aria-label={`Unpin ${parameter.name} from your tracked parameters`}
                        title="Unpin"
                        className="grid size-11 place-items-center rounded-full border-2 border-input bg-card text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <PinOff className="size-5" strokeWidth={2.4} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                    <div className="min-w-0">
                      {latest ? (
                        <>
                          <ResultValue result={latest} className="text-[38px] sm:text-[42px]" />
                          <div className="mt-2">
                            <ResultStatusPill result={latest} />
                          </div>
                        </>
                      ) : (
                        <p className="text-[18px] font-semibold text-muted-foreground">No confirmed results yet</p>
                      )}
                    </div>

                    {charted.length >= 2 ? (
                      <div className="flex flex-col items-end gap-0.5">
                        <ParameterSparkline results={charted} name={parameter.name} />
                        <span className="text-[16px] leading-tight font-semibold text-muted-foreground">
                          {charted.length} on the chart
                        </span>
                      </div>
                    ) : (
                      <p className="text-[19px] font-bold text-muted-foreground">
                        {charted.length === 1 ? '1 result so far' : 'No results yet'}
                      </p>
                    )}
                  </div>

                  {change && previous ? (
                    <p className="mt-3 text-[18px] leading-relaxed text-foreground">
                      <strong className="font-bold">{change.readout}</strong>{' '}
                      <span className="text-muted-foreground">
                        ({formatResultText(previous)} · {previous.dateLabel})
                      </span>
                    </p>
                  ) : null}

                  {latest?.originalValue && latest.originalUnit ? (
                    <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">
                      Converted from {latest.originalValue} {latest.originalUnit} on the original report.
                    </p>
                  ) : null}

                  {waitingCount > 0 ? (
                    <p className="mt-2.5 inline-flex items-center gap-2 rounded-xl border border-caution bg-caution-strong px-3 py-2 text-[16px] leading-tight font-bold text-caution">
                      <Clock className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
                      {waitingCount} {waitingCount === 1 ? 'result' : 'results'} waiting for you to confirm
                    </p>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <span className="text-[16px] leading-snug font-semibold text-muted-foreground">
                      {all.length} {all.length === 1 ? 'result' : 'results'} in your record
                    </span>
                    <span className="link-accent inline-flex min-h-12 items-center gap-1.5">
                      See the full history
                      <ArrowRight className="size-5 flex-none" aria-hidden="true" />
                    </span>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-4 flex items-start gap-2 border-t border-border pt-4 text-[18px] leading-relaxed text-muted-foreground">
        <Pin className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
        Pinned parameters appear at the top of Insights. This only changes what you follow — it never changes your record.
      </p>

      <Modal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Add a parameter"
        description="Search every parameter found in your uploaded reports. Counts are the results on file."
        className="max-w-xl"
      >
        <ParameterPicker
          onToggle={(id) =>
            trackedParameterIds.includes(id) ? unpinParameter(id) : pinParameter(id)
          }
          trackedIds={trackedParameterIds}
        />
        <div className="mt-5 flex justify-end">
          <button type="button" onClick={() => setPickerOpen(false)} className="btn-secondary">
            <Check className="size-5" strokeWidth={2.8} aria-hidden="true" />
            Done
          </button>
        </div>
      </Modal>
    </section>
  )
}
