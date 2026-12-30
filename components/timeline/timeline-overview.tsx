'use client'

import { Fragment, useMemo, useState } from 'react'
import { CalendarRange, Check, ChevronRight, X } from 'lucide-react'
import { CategoryIcon } from '@/components/timeline/category-icon'
import { StatusPill } from '@/components/status-pill'
import { CATEGORY_LABELS, type Category } from '@/lib/health-data'
import {
  TIMELINE_TODAY_ISO,
  periodBounds,
  type TimelineEntry,
  type TimelinePeriodOption,
} from '@/lib/timeline'
import { cn } from '@/lib/utils'

interface TimelineOverviewProps {
  entries: TimelineEntry[]
  period: string
  periodOptions: TimelinePeriodOption[]
  onPeriodChange: (period: string) => void
  focusId: string | null
  onOpenEntry: (entry: TimelineEntry) => void
}

const DAY_MS = 24 * 60 * 60 * 1000
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CATEGORY_ORDER: Category[] = ['result', 'visit', 'prescription', 'scan', 'vaccine', 'trip']
const VIRTUAL_WIDTH = 720

function isoToUtc(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return Date.UTC(year, (month ?? 1) - 1, day ?? 1)
}

function monthStartsBetween(start: number, end: number) {
  const first = new Date(start)
  let year = first.getUTCFullYear()
  let month = first.getUTCMonth()
  const list: { time: number; year: number; month: number }[] = []
  for (let i = 0; i < 600; i += 1) {
    const time = Date.UTC(year, month, 1)
    if (time > end) break
    if (time >= start) list.push({ time, year, month })
    month += 1
    if (month === 12) {
      month = 0
      year += 1
    }
  }
  return list
}

const EVENT_COLOR: Record<Category, string> = {
  result: 'var(--event-result)',
  visit: 'var(--event-visit)',
  prescription: 'var(--event-prescription)',
  scan: 'var(--event-scan)',
  vaccine: 'var(--event-vaccine)',
  trip: 'var(--event-trip)',
}

function EventShape({ category, size = 18 }: { category: Category; size?: number }) {
  const color = EVENT_COLOR[category]
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" className="flex-none overflow-visible">
      {category === 'result' ? <circle cx="10" cy="10" r="6.5" fill={color} stroke="var(--background)" strokeWidth="1.6" /> : null}
      {category === 'visit' ? (
        <rect x="3.5" y="3.5" width="13" height="13" rx="3.2" fill={color} stroke="var(--background)" strokeWidth="1.6" />
      ) : null}
      {category === 'prescription' ? (
        <rect x="1.5" y="6" width="17" height="8" rx="4" fill={color} stroke="var(--background)" strokeWidth="1.6" />
      ) : null}
      {category === 'scan' ? (
        <rect
          x="5"
          y="5"
          width="10"
          height="10"
          rx="1.5"
          transform="rotate(45 10 10)"
          fill={color}
          stroke="var(--background)"
          strokeWidth="1.6"
        />
      ) : null}
      {category === 'vaccine' ? (
        <path d="M10 2.8 L17.6 16.4 L2.4 16.4 Z" fill={color} stroke="var(--background)" strokeWidth="1.6" strokeLinejoin="round" />
      ) : null}
      {category === 'trip' ? (
        <path d="M4 4.2 L17 10 L4 15.8 L7 10 Z" fill={color} stroke="var(--background)" strokeWidth="1.6" strokeLinejoin="round" />
      ) : null}
    </svg>
  )
}

interface MarkerCluster {
  dateISO: string
  dateLabel: string
  entries: TimelineEntry[]
  pct: number
  offset: number
  focused: boolean
}

export function TimelineOverview({
  entries,
  period,
  periodOptions,
  onPeriodChange,
  focusId,
  onOpenEntry,
}: TimelineOverviewProps) {
  const [expandedDate, setExpandedDate] = useState<string | null>(null)

  const layout = useMemo(() => {
    if (entries.length === 0) return null
    const bounds = periodBounds(period)
    const today = isoToUtc(TIMELINE_TODAY_ISO)
    const times = entries.map((entry) => isoToUtc(entry.dateISO))
    const rawStart = Math.min(...times, bounds.start ? isoToUtc(bounds.start) : Infinity)
    const rawEnd = Math.max(...times, bounds.end ? isoToUtc(bounds.end) : today)
    const fixedBounds = Boolean(bounds.start && bounds.end)
    const span = Math.max(DAY_MS, rawEnd - rawStart)
    const pad = fixedBounds ? Math.max(DAY_MS * 2, span * 0.025) : Math.max(DAY_MS * 3, span * 0.02)
    const axisStart = rawStart - pad
    const axisEnd = rawEnd + pad
    const pctForTime = (time: number) => ((time - axisStart) / (axisEnd - axisStart)) * 100

    const multiYear = rawEnd - rawStart > DAY_MS * 400
    const ticks = monthStartsBetween(axisStart, rawEnd)
      .map(({ time, year, month }, index) => {
        let label = ''
        let major = true
        if (!multiYear) {
          label = MONTHS_SHORT[month]
        } else if (month === 0) {
          label = String(year)
        } else if (index === 0) {
          label = `${MONTHS_SHORT[month]} ’${String(year).slice(2)}`
        } else if (month === 6) {
          label = ''
        } else {
          major = false
        }
        return { pct: pctForTime(time), label, major }
      })
      .filter((tick) => tick.major)

    const categories = CATEGORY_ORDER.filter((category) => entries.some((entry) => entry.category === category))
    const lanes = categories.map((category) => {
      const laneEntries = entries
        .filter((entry) => entry.category === category)
        .sort((a, b) => a.dateISO.localeCompare(b.dateISO) || a.title.localeCompare(b.title))
      const byDate = new Map<string, TimelineEntry[]>()
      for (const entry of laneEntries) {
        const list = byDate.get(entry.dateISO) ?? []
        list.push(entry)
        byDate.set(entry.dateISO, list)
      }
      const lastX = [Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY]
      const offsets = [0, -12, 12]
      const clusters: MarkerCluster[] = []
      for (const [dateISO, list] of byDate) {
        const pct = pctForTime(isoToUtc(dateISO))
        const virtualX = (pct / 100) * VIRTUAL_WIDTH
        let slot = offsets.findIndex((_, index) => virtualX - lastX[index] >= 34)
        if (slot === -1) slot = 2
        lastX[slot] = virtualX
        clusters.push({
          dateISO,
          dateLabel: list[0].dateLabel,
          entries: list,
          pct,
          offset: offsets[slot],
          focused: list.some((entry) => entry.id === focusId),
        })
      }
      return { category, clusters }
    })

    return { ticks, lanes }
  }, [entries, period, focusId])

  const expandedCluster = useMemo(() => {
    if (!layout || !expandedDate) return null
    for (const lane of layout.lanes) {
      const cluster = lane.clusters.find((item) => item.dateISO === expandedDate)
      if (cluster) return cluster
    }
    return null
  }, [layout, expandedDate])

  const handleClusterClick = (cluster: MarkerCluster) => {
    if (cluster.entries.length === 1) {
      setExpandedDate(null)
      onOpenEntry(cluster.entries[0])
    } else {
      setExpandedDate((current) => (current === cluster.dateISO ? null : cluster.dateISO))
    }
  }

  const activePeriodLabel = periodOptions.find((option) => option.value === period)?.label ?? 'All time'

  return (
    <section
      aria-labelledby="timeline-overview-heading"
      className="rounded-[26px] border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span
          className="grid size-11 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary"
          aria-hidden="true"
        >
          <CalendarRange className="size-6" strokeWidth={2.1} />
        </span>
        <div className="min-w-0">
          <h2 id="timeline-overview-heading" className="font-display text-[23px] leading-tight font-bold text-primary sm:text-[25px]">
            Timeline at a glance
          </h2>
          <p className="mt-1 text-[18px] leading-snug text-muted-foreground">
            Each coloured shape is one event type. Tap a marker to open it, or choose a period to zoom in.
          </p>
        </div>
      </div>

      <div
        className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Choose a time period to zoom the timeline"
      >
        {periodOptions.map((option) => {
          const active = option.value === period
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onPeriodChange(option.value)}
              className={cn(
                'inline-flex min-h-12 flex-none items-center gap-1.5 rounded-full border-2 px-4 py-2 text-[18px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-background text-foreground hover:underline',
              )}
            >
              {active ? <Check className="size-5 flex-none" strokeWidth={3} aria-hidden="true" /> : null}
              {option.label}
            </button>
          )
        })}
      </div>

      {!layout ? (
        <p className="mt-4 rounded-2xl border-2 border-dashed border-border bg-background px-5 py-8 text-center text-[18px] leading-relaxed text-muted-foreground">
          No entries in {activePeriodLabel.toLowerCase()} for this filter. Choose another period or type.
        </p>
      ) : (
        <div
          className="no-scrollbar mt-4 overflow-x-auto rounded-2xl border border-border bg-background p-3 sm:p-4"
          tabIndex={0}
          role="group"
          aria-label="Horizontal timeline. Scroll sideways to see every event, then choose a marker."
        >
          <div className="min-w-[684px]">
            <div className="flex">
              <div className="sticky left-0 z-20 h-8 w-[124px] flex-none bg-background" aria-hidden="true" />
              <div className="relative h-8 flex-1">
                {layout.ticks.map((tick) => {
                  const edge = tick.label.length > 4 ? 7 : 3.2
                  const labelLeft = Math.min(Math.max(tick.pct, edge), 100 - edge)
                  return (
                    <Fragment key={`${tick.pct.toFixed(3)}-${tick.label}`}>
                      <span
                        className="absolute bottom-0 h-2 border-l border-border"
                        style={{ left: `${tick.pct}%` }}
                        aria-hidden="true"
                      />
                      {tick.label ? (
                        <span
                          className="absolute top-0 -translate-x-1/2 text-[15px] leading-none font-bold whitespace-nowrap text-muted-foreground tabular-nums"
                          style={{ left: `${labelLeft}%` }}
                          aria-hidden="true"
                        >
                          {tick.label}
                        </span>
                      ) : null}
                    </Fragment>
                  )
                })}
              </div>
            </div>

            {layout.lanes.map((lane) => (
              <div key={lane.category} className="flex border-t border-border/70">
                <div className="sticky left-0 z-20 flex h-[48px] w-[124px] flex-none items-center gap-2 bg-background pr-2">
                  <EventShape category={lane.category} size={15} />
                  <span className="text-[16px] leading-tight font-bold text-foreground">
                    {CATEGORY_LABELS[lane.category].plural}
                  </span>
                </div>
                <div className="relative h-[48px] flex-1">
                  <span
                    className="absolute top-1/2 right-0 left-0 border-t border-dashed border-border"
                    aria-hidden="true"
                  />
                  {lane.clusters.map((cluster) => {
                    const single = cluster.entries.length === 1 ? cluster.entries[0] : null
                    const label = single
                      ? `${CATEGORY_LABELS[lane.category].singular}: ${single.title}, ${cluster.dateLabel}. Open details.`
                      : `${cluster.entries.length} ${CATEGORY_LABELS[lane.category].plural.toLowerCase()} on ${cluster.dateLabel}. Show them.`
                    const expanded = expandedDate === cluster.dateISO && cluster.entries.length > 1
                    return (
                      <button
                        key={cluster.dateISO}
                        type="button"
                        aria-label={label}
                        aria-expanded={cluster.entries.length > 1 ? expanded : undefined}
                        onClick={() => handleClusterClick(cluster)}
                        style={{ left: `${cluster.pct}%`, top: `calc(50% + ${cluster.offset}px)` }}
                        className={cn(
                          'absolute grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                          expanded ? 'bg-accent-soft' : 'hover:bg-card',
                          cluster.focused ? 'bg-accent-soft ring-2 ring-primary' : '',
                        )}
                      >
                        <EventShape category={lane.category} size={cluster.entries.length > 1 ? 15 : 19} />
                        {cluster.entries.length > 1 ? (
                          <span
                            className="absolute -top-1 -right-1 grid h-6 min-w-6 place-items-center rounded-full border-2 border-background bg-foreground px-1 text-[14px] leading-none font-bold text-background tabular-nums"
                            aria-hidden="true"
                          >
                            {cluster.entries.length}
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {expandedCluster ? (
        <div className="mt-3 rounded-2xl border border-border bg-background p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-[20px] leading-tight font-bold text-primary">
                {expandedCluster.dateLabel}
              </h3>
              <p className="mt-0.5 text-[16px] leading-snug font-semibold text-muted-foreground">
                {expandedCluster.entries.length} entries on this day
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExpandedDate(null)}
              aria-label="Close this day’s list"
              className="-mt-1 -mr-1 grid size-11 flex-none place-items-center rounded-full text-foreground hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-5" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-2 divide-y divide-border">
            {expandedCluster.entries.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => {
                    setExpandedDate(null)
                    onOpenEntry(entry)
                  }}
                  className="flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-[16px] leading-tight font-bold text-primary">
                      <CategoryIcon category={entry.category} className="size-4" />
                      {CATEGORY_LABELS[entry.category].singular}
                    </span>
                    <span className="mt-0.5 block text-[18px] leading-snug font-semibold text-foreground">
                      {entry.title}
                    </span>
                  </span>
                  <span className="flex flex-none items-center gap-2">
                    {entry.status ? <StatusPill tone={entry.status.tone}>{entry.status.label}</StatusPill> : null}
                    <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
