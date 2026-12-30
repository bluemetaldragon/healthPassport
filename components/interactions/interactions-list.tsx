'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Check,
  CircleAlert,
  ClipboardList,
  FileText,
  Link2,
  MapPin,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react'
import { PageIntro } from '@/components/page-intro'
import { StatusPill, type StatusTone } from '@/components/status-pill'
import { CategoryIcon } from '@/components/timeline/category-icon'
import { useHealthPassport } from '@/components/health-passport-provider'
import { VISITS } from '@/lib/health-data'
import { buildTimeline, type TimelineEntry } from '@/lib/timeline'

function linkedSummary(ids: string[]) {
  let prescriptions = 0
  let results = 0
  let scans = 0
  for (const id of ids) {
    if (id.startsWith('rx-')) prescriptions += 1
    else if (id.startsWith('scan-')) scans += 1
    else results += 1
  }
  const parts: string[] = []
  if (prescriptions) parts.push(`${prescriptions} ${prescriptions === 1 ? 'prescription' : 'prescriptions'}`)
  if (results) parts.push(`${results} ${results === 1 ? 'result' : 'results'}`)
  if (scans) parts.push(`${scans} ${scans === 1 ? 'scan' : 'scans'}`)
  return parts.join(' · ')
}

function statusIcon(tone: StatusTone): LucideIcon {
  if (tone === 'ok') return Check
  if (tone === 'danger') return ArrowUp
  return CircleAlert
}

function linkedLabel(entry: TimelineEntry) {
  if (entry.result) return `${entry.result.marker} · ${entry.result.displayValue} ${entry.result.unit}`
  return entry.title
}

export function InteractionsList() {
  const { results, metforminConfirmed } = useHealthPassport()
  const timeline = useMemo(() => buildTimeline(results, metforminConfirmed), [results, metforminConfirmed])

  return (
    <div className="mx-auto max-w-3xl">
      <PageIntro
        kicker="Interactions"
        title="The visits behind your record"
        description="Every doctor visit, with what was discussed, what was decided, the full uploaded transcript and the documents that came from it."
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-4">
        <span className="mt-0.5 grid size-10 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary">
          <Stethoscope className="size-5" aria-hidden="true" />
        </span>
        <p className="text-[18px] leading-relaxed text-foreground">
          <strong className="font-bold">&ldquo;Interactions&rdquo; here means doctor visits</strong> — the conversations
          behind your care. Each linked prescription and result shows its status: unconfirmed, above range, within
          range and so on. For medicine overlap checks, see Insights.
        </p>
      </div>

      <ul className="space-y-4">
        {VISITS.map((visit) => {
          const linked = visit.linkedIds
            .map((id) => timeline.find((entry) => entry.id === id))
            .filter((entry): entry is TimelineEntry => Boolean(entry))

          return (
            <li key={visit.id}>
              <Link
                href={`/interactions/${visit.id}`}
                className="group block rounded-[26px] border border-border bg-card p-5 transition-all hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-6"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-2 text-[16px] leading-tight font-bold text-primary">
                    <CalendarDays className="size-4 flex-none" aria-hidden="true" />
                    {visit.dateLabel}
                  </span>
                  <span className="text-[18px] font-semibold text-muted-foreground">
                    {visit.weekday} · {visit.time} · {visit.duration}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-[26px] leading-tight font-bold text-primary text-balance sm:text-[30px]">
                  {visit.title}
                </h2>

                <div className="mt-4 flex items-start gap-3">
                  <span className="grid size-12 flex-none place-items-center rounded-full bg-safe-soft font-display text-[18px] font-bold text-primary">
                    {visit.doctorInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[18px] leading-snug font-bold text-foreground">
                      {visit.doctor}{' '}
                      <span className="font-medium text-muted-foreground">· {visit.specialty}</span>
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[16px] leading-snug text-muted-foreground">
                      <MapPin className="size-4 flex-none" aria-hidden="true" />
                      {visit.place}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-[18px] leading-relaxed text-foreground">{visit.summary}</p>

                {linked.length > 0 ? (
                  <div className="mt-4">
                    <p className="text-[16px] leading-snug font-bold text-muted-foreground">
                      Documents from this visit and their status
                    </p>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {linked.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-2xl border border-border bg-background px-3.5 py-2.5"
                        >
                          <span className="flex min-w-0 items-center gap-2 text-[16px] leading-snug font-bold text-foreground">
                            <CategoryIcon category={entry.category} className="size-4 flex-none text-primary" />
                            <span className="min-w-0">{linkedLabel(entry)}</span>
                          </span>
                          {entry.status ? (
                            <StatusPill tone={entry.status.tone} icon={statusIcon(entry.status.tone)}>
                              {entry.status.label}
                            </StatusPill>
                          ) : (
                            <span className="text-[16px] font-semibold text-muted-foreground">
                              {entry.dateLabel}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[16px] font-semibold text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="size-5 text-primary" aria-hidden="true" />
                      Full transcript
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ClipboardList className="size-5 text-primary" aria-hidden="true" />
                      {visit.decisions.length} decisions
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Link2 className="size-5 text-primary" aria-hidden="true" />
                      {linkedSummary(visit.linkedIds)}
                    </span>
                  </div>
                  <span className="link-accent inline-flex min-h-12 items-center gap-1.5">
                    Open visit
                    <ArrowRight className="size-5 flex-none transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
