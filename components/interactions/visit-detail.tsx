'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  Clock,
  FileText,
  Link2,
  MapPin,
  Stethoscope,
} from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { StatusPill, type StatusTone } from '@/components/status-pill'
import { CategoryIcon } from '@/components/timeline/category-icon'
import { useHealthPassport } from '@/components/health-passport-provider'
import { CATEGORY_LABELS, PATIENT, type Category, type Visit } from '@/lib/health-data'
import { buildTimeline } from '@/lib/timeline'
import { cn } from '@/lib/utils'

const FILTER_BY_CATEGORY: Partial<Record<Category, string>> = {
  result: 'results',
  scan: 'scans',
  prescription: 'prescriptions',
}

function pillTone(tone: 'danger' | 'ok' | 'caution' | 'neutral'): StatusTone {
  return tone
}

function statusIcon(tone: 'danger' | 'ok' | 'caution' | 'neutral') {
  if (tone === 'danger') return ArrowUp
  if (tone === 'ok') return Check
  return CircleAlert
}

export function VisitDetail({ visit }: { visit: Visit }) {
  const { results, metforminConfirmed } = useHealthPassport()
  const timeline = useMemo(() => buildTimeline(results, metforminConfirmed), [results, metforminConfirmed])

  const linkedEntries = visit.linkedIds
    .map((id) => timeline.find((entry) => entry.id === id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))

  const doctorLines = visit.transcript.filter((line) => line.speaker === 'doctor').length

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/interactions" className="link-accent inline-flex min-h-12 items-center gap-2">
        <ArrowLeft className="size-5 flex-none" aria-hidden="true" />
        All visits
      </Link>

      <header className="mt-2 mb-6 sm:mb-8">
        <p className="mb-1 text-[18px] leading-snug font-bold text-primary">Visit · {visit.dateLabel}</p>
        <h1 className="font-display text-[36px] leading-tight font-bold text-balance text-primary sm:text-[46px]">
          {visit.title}
        </h1>
        <p className="mt-3 text-[19px] leading-relaxed text-muted-foreground">
          {visit.doctor} · {visit.place}
        </p>
      </header>

      <section
        aria-label="Visit details"
        className="grid gap-4 rounded-[26px] border border-border bg-card p-5 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] sm:p-6"
      >
        <div className="flex items-start gap-3.5">
          <span className="grid size-14 flex-none place-items-center rounded-full bg-safe-soft font-display text-[19px] font-bold text-primary">
            {visit.doctorInitials}
          </span>
          <div className="min-w-0">
            <p className="text-[16px] leading-snug font-semibold text-muted-foreground">Doctor</p>
            <h2 className="mt-0.5 font-display text-[22px] leading-tight font-bold text-primary">{visit.doctor}</h2>
            <p className="mt-0.5 text-[18px] text-muted-foreground">{visit.specialty}</p>
          </div>
        </div>

        <dl className="grid content-start gap-3 border-t border-border pt-4 text-[18px] sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
            <div>
              <dt className="sr-only">Place</dt>
              <dd className="leading-snug font-semibold text-foreground">{visit.place}</dd>
              <dd className="mt-0.5 text-[16px] leading-snug text-muted-foreground">{visit.address}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CalendarDays className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
            <div>
              <dt className="sr-only">Date and time</dt>
              <dd className="leading-snug font-semibold text-foreground">
                {visit.weekday} {visit.dateLabel}
              </dd>
              <dd className="mt-0.5 flex items-center gap-1.5 text-[16px] leading-snug text-muted-foreground">
                <Clock className="size-4 flex-none" aria-hidden="true" />
                {visit.time} · {visit.duration}
              </dd>
            </div>
          </div>
        </dl>
      </section>

      <div className="mt-5 grid gap-5">
        <section aria-labelledby="visit-summary" className="rounded-[26px] border border-border bg-card p-5 sm:p-6">
          <SectionHeading icon={Stethoscope} title="Short summary" id="visit-summary" meta="What the visit was about" />
          <p className="text-[18px] leading-relaxed text-foreground">{visit.summary}</p>
        </section>

        <section aria-labelledby="visit-decisions" className="rounded-[26px] border border-border bg-card p-5 sm:p-6">
          <SectionHeading
            icon={ClipboardCheck}
            title="Decisions made"
            id="visit-decisions"
            meta="What was agreed and recorded at the visit"
          />
          <ul className="space-y-3">
            {visit.decisions.map((decision) => (
              <li key={decision} className="flex items-start gap-3 text-[18px] leading-relaxed font-medium text-foreground">
                <span className="mt-0.5 grid size-7 flex-none place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                </span>
                <span>{decision}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="visit-transcript" className="overflow-hidden rounded-[26px] border border-border bg-card">
          <div className="border-b border-border bg-card px-5 py-4 sm:px-6">
            <SectionHeading
              icon={FileText}
              title="Full uploaded transcript"
              id="visit-transcript"
              meta={`Uploaded ${visit.dateLabel} · ${visit.transcript.length} exchanges · ${visit.doctor} & ${PATIENT.name}`}
              className="mb-0"
              size="sm"
            />
          </div>
          <div className="bg-background px-5 py-5 sm:px-7 sm:py-7">
            <ol className="space-y-5">
              {visit.transcript.map((line, index) => {
                const isDoctor = line.speaker === 'doctor'
                return (
                  <li key={`${index}-${line.text.slice(0, 16)}`} className="grid gap-1">
                    <span
                      className={cn(
                        'flex items-center gap-2 text-[16px] leading-snug font-bold',
                        isDoctor ? 'text-primary' : 'text-muted-foreground',
                      )}
                    >
                      <span
                        className={cn(
                          'grid size-7 flex-none place-items-center rounded-full text-[16px] font-bold',
                          isDoctor ? 'bg-primary text-primary-foreground' : 'border border-border bg-background text-foreground',
                        )}
                        aria-hidden="true"
                      >
                        {isDoctor ? 'D' : 'M'}
                      </span>
                      {isDoctor ? visit.doctor : PATIENT.name}
                    </span>
                    <p className={cn('pl-9 text-[18px] leading-relaxed', isDoctor ? 'text-foreground' : 'text-foreground')}>
                      {line.text}
                    </p>
                  </li>
                )
              })}
            </ol>
            <p className="mt-6 border-t border-border pt-4 text-[18px] leading-relaxed text-muted-foreground">
              End of uploaded transcript · {visit.transcript.length} exchanges ({doctorLines} from the doctor). This is
              the full text as uploaded; nothing has been summarised or removed.
            </p>
          </div>
        </section>

        <section aria-labelledby="visit-linked" className="rounded-[26px] border border-border bg-card p-5 sm:p-6">
          <SectionHeading
            icon={Link2}
            title="Linked prescriptions & results"
            id="visit-linked"
            meta="Documents that came from this visit and their status"
          />
          <p className="mb-4 rounded-2xl border border-border bg-background px-4 py-3 text-[18px] leading-relaxed text-muted-foreground">
            <strong className="font-semibold text-foreground">Unconfirmed</strong> means not yet checked against the
            original document. <strong className="font-semibold text-foreground">Above range</strong>,{' '}
            <strong className="font-semibold text-foreground">Below range</strong> and{' '}
            <strong className="font-semibold text-foreground">Within range</strong> compare a result with the reference
            range from the laboratory that ran that test.
          </p>
          {linkedEntries.length === 0 ? (
            <p className="text-[18px] text-muted-foreground">No documents are linked to this visit yet.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:grid-cols-3">
              {linkedEntries.map((entry) => {
                const filter = FILTER_BY_CATEGORY[entry.category]
                const href = entry.href ?? (filter ? `/timeline?filter=${filter}&focus=${entry.id}` : `/timeline`)
                return (
                  <li key={entry.id} className="min-w-0">
                    <Link
                      href={href}
                      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-border bg-background transition-all hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-border">
                        {entry.file ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={entry.file.src}
                            alt={`${entry.title} — document thumbnail`}
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-muted-foreground">
                            <FileText className="size-8" aria-hidden="true" />
                          </div>
                        )}
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-[16px] leading-tight font-bold text-primary">
                          <CategoryIcon category={entry.category} className="size-4" />
                          {CATEGORY_LABELS[entry.category].singular}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-[18px] leading-tight font-bold text-primary">{entry.title}</h3>
                          <ChevronRight
                            className="mt-0.5 size-5 flex-none text-foreground transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-[16px] font-semibold text-muted-foreground">{entry.dateLabel}</span>
                          {entry.status ? (
                            <StatusPill tone={pillTone(entry.status.tone)} icon={statusIcon(entry.status.tone)}>
                              {entry.status.label}
                            </StatusPill>
                          ) : null}
                        </div>
                        {entry.result ? (
                          <p className="mt-1.5 text-[16px] leading-snug text-muted-foreground">
                            {entry.result.lab} · Reference {entry.result.refLabel}
                          </p>
                        ) : null}
                        <span className="link-accent mt-2 inline-flex min-h-12 items-center gap-1.5">
                          Open
                          <ArrowRight className="size-5 flex-none" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
