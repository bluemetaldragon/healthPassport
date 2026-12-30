'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowRight,
  ArrowUp,
  Check,
  ChevronRight,
  CircleAlert,
  Maximize2,
} from 'lucide-react'
import { Modal } from '@/components/modal'
import { PageIntro } from '@/components/page-intro'
import { StatusPill, type StatusTone } from '@/components/status-pill'
import { CategoryIcon } from '@/components/timeline/category-icon'
import { TimelineOverview } from '@/components/timeline/timeline-overview'
import { useHealthPassport } from '@/components/health-passport-provider'
import { CATEGORY_LABELS, Category, type LabResult } from '@/lib/health-data'
import { PARAMETER_BY_ID } from '@/lib/parameters'
import {
  buildTimeline,
  filterEntriesByPeriod,
  groupByYear,
  timelinePeriodOptions,
  type TimelineEntry,
  type TimelineStatus,
} from '@/lib/timeline'
import { cn } from '@/lib/utils'

type FilterValue = 'all' | 'results' | 'visits' | 'prescriptions' | 'scans' | 'vaccines' | 'trips'

const FILTERS: { value: FilterValue; label: string; category?: Category }[] = [
  { value: 'all', label: 'All' },
  { value: 'results', label: 'Results', category: 'result' },
  { value: 'visits', label: 'Visits', category: 'visit' },
  { value: 'prescriptions', label: 'Prescriptions', category: 'prescription' },
  { value: 'scans', label: 'Scans', category: 'scan' },
  { value: 'vaccines', label: 'Vaccines', category: 'vaccine' },
  { value: 'trips', label: 'Trips', category: 'trip' },
]

function parseFilter(value: string | null): FilterValue {
  return FILTERS.some((filter) => filter.value === value) ? (value as FilterValue) : 'all'
}

function statusToneToPill(tone: TimelineStatus['tone']): StatusTone {
  return tone
}

function statusIcon(tone: TimelineStatus['tone']) {
  if (tone === 'danger') return ArrowUp
  if (tone === 'ok') return Check
  return CircleAlert
}

function monthAndDay(dateISO: string) {
  const [, month, day] = dateISO.split('-')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return { day: day ?? '', month: months[Number(month) - 1] ?? '' }
}

function InsightLink({ result }: { result: LabResult }) {
  const parameter = PARAMETER_BY_ID[result.parameterId]
  return (
    <Link
      href={`/insights/parameter/${result.parameterId}`}
      className="link-accent inline-flex min-h-12 items-center justify-between gap-3"
    >
      See {parameter?.name ?? result.marker} in Insights
      <ArrowRight className="size-5 flex-none" aria-hidden="true" />
    </Link>
  )
}

export function TimelineClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { results, metforminConfirmed, openDocument } = useHealthPassport()
  const [selected, setSelected] = useState<TimelineEntry | null>(null)

  const filter = parseFilter(searchParams.get('filter'))
  const focusId = searchParams.get('focus')
  const allEntries = useMemo(() => buildTimeline(results, metforminConfirmed), [results, metforminConfirmed])
  const periodOptions = useMemo(() => timelinePeriodOptions(allEntries), [allEntries])
  const requestedPeriod = searchParams.get('period')
  const period = periodOptions.some((option) => option.value === requestedPeriod) ? (requestedPeriod as string) : 'all'

  const activeFilter = FILTERS.find((item) => item.value === filter) ?? FILTERS[0]
  const activePeriodLabel = periodOptions.find((option) => option.value === period)?.label ?? 'All time'

  const periodScoped = useMemo(() => filterEntriesByPeriod(allEntries, period), [allEntries, period])
  const filteredEntries = useMemo(() => {
    if (!activeFilter.category) return periodScoped
    return periodScoped.filter((entry) => entry.category === activeFilter.category)
  }, [periodScoped, activeFilter.category])

  const groups = useMemo(() => groupByYear(filteredEntries), [filteredEntries])

  const scrollToEntry = (id: string) => {
    const el = document.getElementById(`entry-${id}`)
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  }

  useEffect(() => {
    if (!focusId) return
    const timer = window.setTimeout(() => scrollToEntry(focusId), 160)
    return () => window.clearTimeout(timer)
  }, [focusId, filter, period])

  const navigate = (next: { filter?: FilterValue; period?: string; focus?: string | null }) => {
    const nextFilter = next.filter ?? filter
    const nextPeriod = next.period ?? period
    const nextFocus = 'focus' in next ? next.focus : focusId
    const params = new URLSearchParams()
    if (nextFilter !== 'all') params.set('filter', nextFilter)
    if (nextPeriod !== 'all') params.set('period', nextPeriod)
    if (nextFocus) params.set('focus', nextFocus)
    const query = params.toString()
    router.replace(query ? `/timeline?${query}` : '/timeline', { scroll: false })
  }

  const setFilter = (next: FilterValue) => {
    if (next === filter) return
    navigate({ filter: next })
  }

  const setPeriod = (next: string) => {
    if (next === period) return
    navigate({ period: next, focus: null })
  }

  const openEntry = (entry: TimelineEntry) => {
    if (entry.href) {
      router.push(entry.href)
      return
    }
    navigate({ focus: entry.id })
    setSelected(entry)
  }

  const closeSelected = () => {
    setSelected(null)
    window.setTimeout(() => {
      if (focusId) scrollToEntry(focusId)
    }, 60)
  }

  const counts = useMemo(() => {
    const map: Record<FilterValue, number> = {
      all: periodScoped.length,
      results: 0,
      visits: 0,
      prescriptions: 0,
      scans: 0,
      vaccines: 0,
      trips: 0,
    }
    for (const entry of periodScoped) {
      const matching = FILTERS.find((f) => f.category === entry.category)
      if (matching) map[matching.value] += 1
    }
    return map
  }, [periodScoped])

  return (
    <div className="mx-auto max-w-3xl">
      <PageIntro
        kicker="Timeline"
        title="Your record, over time"
        description="Lab results, visits, prescriptions, scans, vaccines and trips, newest first. Use the overview to jump straight to an event, or filter by period and type. Tap any thumbnail to open the original document."
      />

      <TimelineOverview
        entries={filteredEntries}
        period={period}
        periodOptions={periodOptions}
        onPeriodChange={setPeriod}
        focusId={focusId}
        onOpenEntry={openEntry}
      />

      <div className="mt-5 flex flex-col gap-3">
        <div
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          role="group"
          aria-label="Filter timeline by type"
        >
          {FILTERS.map((item) => {
            const active = item.value === filter
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.value)}
                className={cn(
                  'inline-flex min-h-12 flex-none items-center gap-1.5 rounded-full border-2 px-4 py-2 text-[18px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  active
                    ? 'border-primary bg-accent-soft text-primary'
                    : 'border-input bg-background text-foreground hover:underline',
                )}
              >
                {active ? <Check className="size-5 flex-none" strokeWidth={3} aria-hidden="true" /> : null}
                {item.label}
                <span
                  className={cn(
                    'text-[16px] leading-none font-bold tabular-nums',
                    active ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {counts[item.value]}
                </span>
              </button>
            )
          })}
        </div>
        <p className="text-[18px] leading-snug text-muted-foreground" aria-live="polite">
          Showing {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'} · {activePeriodLabel}
          {activeFilter.category ? ` · ${activeFilter.label}` : ' · all types'} · newest first
        </p>
      </div>

      {groups.length === 0 ? (
        <div className="mt-8 rounded-[26px] border-2 border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="font-display text-[22px] font-bold text-primary">Nothing in this view yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[18px] leading-relaxed text-muted-foreground">
            {activePeriodLabel === 'All time'
              ? 'Entries appear here as soon as they are confirmed and added to your record.'
              : `No entries match ${activePeriodLabel.toLowerCase()} and this type. Try another period or show all time.`}
          </p>
          {period !== 'all' ? (
            <button type="button" onClick={() => setPeriod('all')} className="btn-secondary mt-4">
              Show all time
            </button>
          ) : null}
        </div>
      ) : (
        <div className="mt-6 space-y-9">
          {groups.map((group) => (
            <section key={group.year} aria-labelledby={`year-${group.year}`}>
              <div className="mb-4 flex items-center gap-3">
                <h2 id={`year-${group.year}`} className="font-display text-[28px] leading-none font-bold text-primary">
                  {group.year}
                </h2>
                <span className="h-px flex-1 bg-border" aria-hidden="true" />
                <span className="text-[16px] font-semibold text-muted-foreground">
                  {group.entries.length} {group.entries.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <ol className="space-y-3">
                {group.entries.map((entry) => {
                  const focused = focusId === entry.id
                  const { day, month } = monthAndDay(entry.dateISO)
                  const contentClass =
                    'min-w-0 flex-1 rounded-[16px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                  const content = (
                    <>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[16px] leading-tight font-bold text-primary">
                          <CategoryIcon category={entry.category} className="size-5" />
                          {CATEGORY_LABELS[entry.category].singular}
                        </span>
                        <span className="text-[16px] text-muted-foreground sm:hidden">· {entry.dateLabel}</span>
                        {entry.status ? (
                          <StatusPill
                            tone={statusToneToPill(entry.status.tone)}
                            icon={statusIcon(entry.status.tone)}
                            className="ml-0.5"
                          >
                            {entry.status.label}
                          </StatusPill>
                        ) : null}
                      </div>
                      <h3 className="mt-1.5 font-display text-[21px] leading-tight font-bold text-primary sm:text-[23px]">
                        {entry.title}
                      </h3>
                      <p className="mt-1 text-[18px] leading-relaxed text-muted-foreground">{entry.meta}</p>
                    </>
                  )

                  return (
                    <li key={entry.id} id={`entry-${entry.id}`} className="scroll-mt-28">
                      <article
                        className={cn(
                          'group relative flex items-stretch gap-3 rounded-[22px] border bg-card p-3 transition-all duration-200 sm:gap-4 sm:p-4',
                          focused
                            ? 'border-foreground shadow-[0_12px_34px_rgba(51,0,105,0.18)] ring-2 ring-accent'
                            : 'border-border hover:border-foreground',
                        )}
                      >
                        <div className="hidden w-[76px] flex-none flex-col items-center justify-center rounded-[16px] border border-border bg-background text-center sm:flex">
                          <span className="font-display text-[26px] leading-none font-bold text-primary tabular-nums">
                            {day}
                          </span>
                          <span className="mt-1 text-[16px] leading-none font-bold text-muted-foreground">{month}</span>
                        </div>

                        {entry.href ? (
                          <Link href={entry.href} className={cn(contentClass, 'flex min-h-12 flex-col justify-center py-1.5')}>
                            {content}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelected(entry)}
                            className={cn(contentClass, 'flex min-h-12 flex-col justify-center py-1.5')}
                          >
                            {content}
                          </button>
                        )}

                        {entry.file ? (
                          <button
                            type="button"
                            onClick={() =>
                              openDocument({
                                src: entry.file!.src,
                                title: entry.file!.title,
                                subtitle: entry.file!.label,
                              })
                            }
                            aria-label={`Open original: ${entry.file.title}`}
                            className="relative h-[112px] w-[86px] flex-none self-center overflow-hidden rounded-[14px] border border-border bg-border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:h-[124px] sm:w-[96px]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={entry.file.src}
                              alt=""
                              className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-primary py-1.5 text-[16px] leading-tight font-bold text-primary-foreground">
                              <Maximize2 className="size-4" aria-hidden="true" />
                              View
                            </span>
                          </button>
                        ) : entry.href ? (
                          <span
                            className="hidden size-11 flex-none place-items-center self-center rounded-full border-2 border-foreground text-foreground sm:grid"
                            aria-hidden="true"
                          >
                            <ChevronRight className="size-6" />
                          </span>
                        ) : null}
                      </article>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      )}

      <Modal
        open={selected !== null}
        onClose={closeSelected}
        title={selected?.title ?? ''}
        description={selected?.meta}
      >
        {selected ? (
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[16px] leading-tight font-bold text-foreground">
                <CategoryIcon category={selected.category} className="size-4" />
                {CATEGORY_LABELS[selected.category].singular}
              </span>
              <span className="text-[16px] font-semibold text-muted-foreground">{selected.dateLabel}</span>
              {selected.status ? (
                <StatusPill
                  tone={statusToneToPill(selected.status.tone)}
                  icon={statusIcon(selected.status.tone)}
                  size="md"
                >
                  {selected.status.label}
                </StatusPill>
              ) : null}
            </div>

            <p className="mt-4 text-[18px] leading-relaxed text-foreground">{selected.summary}</p>

            {selected.result ? (
              <div className="mt-4 rounded-2xl border border-border bg-background p-4">
                <p className="text-[16px] font-bold text-muted-foreground">{selected.result.marker}</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-[38px] leading-none font-bold text-primary tabular-nums">
                    {selected.result.displayValue}
                  </span>
                  <span className="font-display text-[20px] font-bold text-muted-foreground">
                    {selected.result.unit}
                  </span>
                </div>
                {selected.result.originalValue && selected.result.originalUnit ? (
                  <p className="mt-1.5 text-[16px] leading-snug text-muted-foreground">
                    Converted from {selected.result.originalValue} {selected.result.originalUnit} on the original report.
                  </p>
                ) : null}
                <p className="mt-2 text-[16px] leading-snug text-muted-foreground">
                  Lab reference range: {selected.result.refLabel}
                </p>
              </div>
            ) : null}

            {selected.details && selected.details.length > 0 ? (
              <dl className="mt-4 divide-y divide-border border-y border-border">
                {selected.details.map((detail) => (
                  <div key={detail.label} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-4 py-2.5">
                    <dt className="text-[16px] font-semibold text-muted-foreground">{detail.label}</dt>
                    <dd className="text-[18px] leading-snug font-semibold text-foreground">{detail.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {selected.result ? (
              <p className="mt-3 text-[18px] leading-relaxed text-muted-foreground">{selected.result.note}</p>
            ) : null}

            {selected.file ? (
              <button
                type="button"
                onClick={() => {
                  const file = selected.file
                  setSelected(null)
                  if (file) openDocument({ src: file.src, title: file.title, subtitle: file.label })
                }}
                className="mt-4 flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 border-input bg-background p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.file.src}
                  alt=""
                  className="h-20 w-16 flex-none rounded-xl border border-border object-cover object-top"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] leading-snug font-bold text-foreground">Open the original</span>
                  <span className="mt-0.5 block text-[16px] leading-snug text-muted-foreground">
                    {selected.file.label} · full screen, zoom and pinch
                  </span>
                </span>
                <Maximize2 className="size-6 flex-none text-primary" aria-hidden="true" />
              </button>
            ) : null}

            {selected.result ? (
              <div className="mt-4">
                <InsightLink result={selected.result} />
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

export function TimelineLoading() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageIntro kicker="Timeline" title="Your record, over time" description="Loading entries…" />
      <div className="h-60 animate-pulse rounded-[26px] border border-border bg-card" />
      <div className="mt-5 flex gap-2">
        {FILTERS.map((item) => (
          <span key={item.value} className="h-12 w-20 animate-pulse rounded-full bg-secondary" />
        ))}
      </div>
      <div className="mt-6 space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-[22px] border border-border bg-card" />
        ))}
      </div>
    </div>
  )
}
