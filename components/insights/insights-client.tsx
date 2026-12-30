'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  ArrowUp,
  ChartLine,
  Check,
  ChevronDown,
  CircleAlert,
  CircleHelp,
  Clock,
  FileQuestion,
  Info,
  MessageSquareText,
  Pill,
  TriangleAlert,
} from 'lucide-react'
import { Hba1cChart } from '@/components/insights/hba1c-chart'
import { TrackedParameters } from '@/components/insights/tracked-parameters'
import { PageIntro } from '@/components/page-intro'
import { SectionHeading } from '@/components/section-heading'
import { StatusPill } from '@/components/status-pill'
import { useHealthPassport } from '@/components/health-passport-provider'
import type { LabResult } from '@/lib/health-data'

function LinkArrow({ href, children, className = '' }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`link-accent inline-flex min-h-12 items-center gap-1.5 ${className}`}
    >
      {children}
      <ArrowRight className="size-5 flex-none" aria-hidden="true" />
    </Link>
  )
}

function EmptyTrend({ ldl }: { ldl?: LabResult }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background px-5 py-7 text-center">
      <h3 className="font-display text-[21px] leading-tight font-bold text-primary">Not enough results yet</h3>
      <p className="mt-2 max-w-sm text-[18px] leading-relaxed text-muted-foreground">
        {ldl ? (
          <>
            One result is on file — <strong className="font-bold text-foreground">{ldl.displayValue} {ldl.unit}</strong> on{' '}
            {ldl.dateLabel}. A trend needs at least two results.
          </>
        ) : (
          'No results are on file yet. A trend needs at least two results.'
        )}
      </p>
      {ldl ? (
        <LinkArrow href={`/timeline?filter=results&focus=${ldl.id}`} className="mt-2">
          See the result
        </LinkArrow>
      ) : null}
    </div>
  )
}

export function InsightsClient() {
  const { results, metforminConfirmed } = useHealthPassport()

  const hba1cAsc = useMemo(
    () =>
      results
        .filter((r) => r.marker === 'HbA1c')
        .sort((a, b) => a.dateISO.localeCompare(b.dateISO)),
    [results],
  )
  const ldlResults = useMemo(
    () =>
      results
        .filter((r) => r.marker === 'LDL cholesterol')
        .sort((a, b) => a.dateISO.localeCompare(b.dateISO)),
    [results],
  )
  const ldl = ldlResults[0]

  const hba1cDesc = useMemo(() => [...hba1cAsc].reverse(), [hba1cAsc])
  const latest = hba1cDesc[0]
  const previous = hba1cDesc[1]
  const aboveCount = hba1cAsc.filter((r) => r.flag === 'above').length
  const highest = [...hba1cAsc].sort((a, b) => b.value - a.value)[0]
  const lowest = [...hba1cAsc].sort((a, b) => a.value - b.value)[0]

  const diff = latest && previous ? Math.abs(latest.value - previous.value) : 0
  const differenceLabel = diff.toFixed(1)
  const changeDirection =
    latest && previous ? (latest.value > previous.value ? 'higher' : latest.value < previous.value ? 'lower' : 'the same') : ''

  return (
    <div className="mx-auto max-w-4xl">
      <PageIntro
        kicker="Insights"
        title="Patterns in your results"
        description="Follow the results you care about, and read what your recorded data shows — what changed, what is missing, and what is worth asking about. Every point links back to the source."
      />

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-4 sm:px-5">
        <span className="mt-0.5 grid size-10 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary">
          <Info className="size-5" strokeWidth={2.3} aria-hidden="true" />
        </span>
        <p className="text-[18px] leading-relaxed text-foreground">
          <strong className="font-bold">These are patterns, not a diagnosis.</strong> Insights never suggest a dose or
          treatment. Use them as prompts for a conversation with your doctor or pharmacist.
        </p>
      </div>

      <div className="space-y-5">
        <TrackedParameters />

        <section
          id="hba1c-card"
          aria-labelledby="hba1c-heading"
          className="scroll-mt-24 rounded-[26px] border border-border bg-card p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="flex items-start gap-3">
              <span
                className="grid size-11 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary"
                aria-hidden="true"
              >
                <Activity className="size-6" strokeWidth={2.1} />
              </span>
              <div>
                <h2 id="hba1c-heading" className="font-display text-[25px] leading-tight font-bold text-primary sm:text-[28px]">
                  HbA1c over time
                </h2>
                <p className="mt-1 text-[18px] leading-snug text-muted-foreground">
                  {hba1cAsc.length} {hba1cAsc.length === 1 ? 'result' : 'results'}
                  {hba1cAsc.length > 0 ? ` · ${hba1cAsc[0].shortDate} – ${hba1cAsc[hba1cAsc.length - 1].shortDate}` : ''}
                </p>
              </div>
            </div>

            {latest ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-[16px] leading-snug font-semibold text-muted-foreground">Latest · {latest.dateLabel}</p>
                  <p className="font-display text-[42px] leading-none font-bold text-primary tabular-nums">
                    {latest.displayValue}
                    <span className="ml-0.5 text-[24px] font-bold text-muted-foreground">%</span>
                  </p>
                </div>
                <StatusPill
                  tone={latest.flag === 'above' ? 'danger' : 'ok'}
                  icon={latest.flag === 'above' ? ArrowUp : Check}
                  size="md"
                >
                  {latest.flag === 'above' ? 'Above range' : 'Within range'}
                </StatusPill>
              </div>
            ) : null}
          </div>

          {hba1cAsc.length >= 2 ? (
            <>
              <div className="mt-5 rounded-2xl border border-border bg-background p-2 sm:p-4">
                <Hba1cChart results={hba1cAsc} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-[16px] font-semibold text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-7 rounded-[4px] border border-primary bg-safe-soft" aria-hidden="true" />
                  Lab reference range 4.0–5.6%
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rotate-45 bg-destructive" aria-hidden="true" />
                  Above range
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-full bg-primary" aria-hidden="true" />
                  Within range
                </span>
              </div>

              <details className="group mt-4 rounded-2xl border border-border bg-background">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[18px] font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  View data table ({hba1cAsc.length} results)
                  <ChevronDown
                    className="size-5 flex-none text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="overflow-x-auto border-t border-border px-2 pb-2">
                  <table className="w-full min-w-[430px] border-collapse text-left">
                    <thead>
                      <tr className="text-[16px] font-bold text-muted-foreground">
                        <th scope="col" className="px-2 py-3 font-bold">Date</th>
                        <th scope="col" className="px-2 py-3 font-bold">HbA1c</th>
                        <th scope="col" className="px-2 py-3 font-bold">Lab reference</th>
                        <th scope="col" className="px-2 py-3 font-bold">Flag</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...hba1cAsc].reverse().map((result) => (
                        <tr key={result.id} className="border-t border-border">
                          <td className="px-2 py-2.5 text-[16px]">
                            <Link
                              href={`/timeline?filter=results&focus=${result.id}`}
                              className="link-accent inline-flex min-h-12 items-center"
                            >
                              {result.dateLabel}
                            </Link>
                          </td>
                          <td className="px-2 py-2.5 font-display text-[18px] font-bold text-foreground tabular-nums">
                            {result.displayValue}%
                          </td>
                          <td className="px-2 py-2.5 text-[16px] text-muted-foreground">{result.refLabel}</td>
                          <td className="px-2 py-2.5">
                            <StatusPill
                              tone={result.flag === 'above' ? 'danger' : 'ok'}
                              icon={result.flag === 'above' ? ArrowUp : Check}
                            >
                              {result.flag === 'above' ? 'Above range' : 'Within range'}
                            </StatusPill>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>

              <div className="mt-6 border-t border-border pt-5">
                <h3 className="font-display text-[21px] leading-tight font-bold text-primary">
                  What the HbA1c results show
                </h3>
                <ul className="mt-2 divide-y divide-border">
                  <li className="pb-3">
                    <p className="text-[18px] leading-relaxed text-foreground">
                      <strong className="font-bold text-foreground">
                        {aboveCount === hba1cAsc.length
                          ? `All ${hba1cAsc.length} results`
                          : `${aboveCount} of ${hba1cAsc.length} results`}
                      </strong>{' '}
                      are above the lab reference range of 4.0–5.6%.
                    </p>
                    <LinkArrow href="/timeline?filter=results" className="mt-1">
                      See all results on the timeline
                    </LinkArrow>
                  </li>
                  <li className="py-3">
                    <p className="text-[18px] leading-relaxed text-foreground">
                      The highest result on file is <strong className="font-bold text-foreground">{highest.displayValue}%</strong>{' '}
                      ({highest.dateLabel}). The lowest is{' '}
                      <strong className="font-bold text-foreground">{lowest.displayValue}%</strong> ({lowest.dateLabel}).
                    </p>
                    <LinkArrow href={`/timeline?filter=results&focus=${lowest.id}`} className="mt-1">
                      See the lowest result
                    </LinkArrow>
                  </li>
                  {latest && previous ? (
                    <li className="pt-3">
                      <p className="text-[18px] leading-relaxed text-foreground">
                        The latest result, <strong className="font-bold text-foreground">{latest.displayValue}%</strong> (
                        {latest.dateLabel}), is{' '}
                        {changeDirection === 'the same' ? (
                          'the same as'
                        ) : (
                          <>
                            <strong className="font-bold text-foreground">{differenceLabel} percentage points</strong>{' '}
                            {changeDirection} than
                          </>
                        )}{' '}
                        the previous result, <strong className="font-bold text-foreground">{previous.displayValue}%</strong>{' '}
                        ({previous.dateLabel}).
                      </p>
                      <LinkArrow href={`/timeline?filter=results&focus=${latest.id}`} className="mt-1">
                        See the latest result
                      </LinkArrow>
                    </li>
                  ) : null}
                </ul>
              </div>
            </>
          ) : (
            <div className="mt-5">
              <EmptyTrend ldl={latest} />
            </div>
          )}
        </section>

        <section
          id="ldl-card"
          aria-labelledby="ldl-heading"
          className="scroll-mt-24 rounded-[26px] border border-border bg-card p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="flex items-start gap-3">
              <span
                className="grid size-11 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary"
                aria-hidden="true"
              >
                <ChartLine className="size-6" strokeWidth={2.1} />
              </span>
              <div>
                <h2 id="ldl-heading" className="font-display text-[25px] leading-tight font-bold text-primary sm:text-[28px]">
                  LDL cholesterol
                </h2>
                <p className="mt-1 text-[18px] leading-snug text-muted-foreground">
                  {ldlResults.length} {ldlResults.length === 1 ? 'result' : 'results'} on file
                </p>
              </div>
            </div>
            {ldl ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-[16px] leading-snug font-semibold text-muted-foreground">Latest · {ldl.dateLabel}</p>
                  <p className="font-display text-[36px] leading-none font-bold text-primary tabular-nums">
                    {ldl.displayValue}
                    <span className="ml-1 text-[20px] font-bold text-muted-foreground">{ldl.unit}</span>
                  </p>
                </div>
                <StatusPill tone="ok" icon={Check} size="md">
                  Within range
                </StatusPill>
              </div>
            ) : null}
          </div>

          <div className="mt-5">
            {ldlResults.length >= 2 ? (
              <p className="text-[18px] text-foreground">
                {ldlResults.length} results are on file. The latest is {ldlResults[ldlResults.length - 1].displayValue}{' '}
                {ldlResults[ldlResults.length - 1].unit}.
              </p>
            ) : (
              <EmptyTrend ldl={ldl} />
            )}
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <section
            id="overlaps"
            aria-labelledby="overlaps-heading"
            className="scroll-mt-24 rounded-[26px] border border-border bg-card p-5 sm:p-6"
          >
            <SectionHeading
              icon={Pill}
              title="Possible medicine overlaps"
              id="overlaps-heading"
              meta="The same active ingredient recorded more than once"
              action={<StatusPill tone="caution" icon={CircleAlert}>1 to check</StatusPill>}
            />
            <div className="rounded-2xl border-2 border-caution bg-caution-soft p-4 text-caution">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-caution bg-caution-strong px-3 py-1 text-[16px] leading-tight font-bold text-caution">
                  <TriangleAlert className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
                  Possible overlap
                </span>
                <span className="font-display text-[19px] leading-tight font-bold text-caution">Metformin</span>
              </div>
              <p className="mt-3 text-[18px] leading-relaxed font-bold text-caution">
                Metformin is recorded twice: once in Current medicines and once on the renewal prescription dated 12 Nov
                2026.
              </p>
              <p className="mt-1.5 text-[18px] leading-relaxed text-caution">
                {metforminConfirmed
                  ? 'The renewal prescription is now confirmed. Two records of the same medicine can be counted twice when a medicine list is shared.'
                  : 'The renewal prescription is still unconfirmed. Showing both records to a pharmacist can help them check the supply.'}
              </p>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
              <LinkArrow href="/prescriptions/metformin-renewal">See the prescription</LinkArrow>
              <LinkArrow href="/#medicines">See current medicines</LinkArrow>
            </div>
            <p className="mt-2 text-[18px] leading-relaxed text-muted-foreground">
              No other overlapping active ingredients were found. Atorvastatin and clopidogrel each appear once. An
              overlap flag is not a judgment about whether a medicine is right for you.
            </p>
          </section>

          <section
            id="record-gaps"
            aria-labelledby="gaps-heading"
            className="scroll-mt-24 rounded-[26px] border border-border bg-card p-5 sm:p-6"
          >
            <SectionHeading
              icon={FileQuestion}
              title="Missing or overdue"
              id="gaps-heading"
              meta="Gaps in the record — not a diagnosis"
              action={<StatusPill tone="neutral">3 items</StatusPill>}
            />
            <ul className="divide-y divide-border">
              <li className="pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone="caution" icon={FileQuestion}>Missing</StatusPill>
                  <h3 className="font-display text-[20px] leading-tight font-bold text-primary">Eye screening report</h3>
                </div>
                <p className="mt-2 text-[18px] leading-relaxed text-foreground">
                  Dr Vasquez referred you for annual retinal eye screening on 12 Nov 2026. No screening report is in your
                  record yet.
                </p>
                <LinkArrow href="/interactions/visit-2026-11-12" className="mt-1">
                  See the visit
                </LinkArrow>
              </li>
              <li className="py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone="caution" icon={Clock}>Overdue</StatusPill>
                  <h3 className="font-display text-[20px] leading-tight font-bold text-primary">Flu vaccine</h3>
                </div>
                <p className="mt-2 text-[18px] leading-relaxed text-foreground">
                  The most recent flu vaccine in your record is from <strong className="font-semibold text-foreground">02 Oct 2025</strong>{' '}
                  — more than 12 months ago. No 2026–27 vaccine is recorded.
                </p>
                <LinkArrow href="/timeline?filter=vaccines&focus=vaccine-flu-2025" className="mt-1">
                  See the recorded vaccine
                </LinkArrow>
              </li>
              <li className="pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone="neutral" icon={CircleHelp}>Not filled in</StatusPill>
                  <h3 className="font-display text-[20px] leading-tight font-bold text-primary">Yellow fever vaccine</h3>
                </div>
                <p className="mt-2 text-[18px] leading-relaxed text-foreground">
                  This field is empty in your vaccine record. <strong className="font-semibold text-foreground">Not filled in</strong>{' '}
                  means no information is recorded — it is not the same as “none known”.
                </p>
                <LinkArrow href="/#vaccines" className="mt-1">
                  See your vaccines
                </LinkArrow>
              </li>
            </ul>
          </section>
        </div>

        <section
          id="questions"
          aria-labelledby="questions-heading"
          className="scroll-mt-24 rounded-[26px] border border-border bg-card p-5 sm:p-6"
        >
          <SectionHeading
            icon={MessageSquareText}
            title="Questions for your doctor"
            id="questions-heading"
            meta="Built from your record · take these to your next appointment"
          />
          <ol className="grid gap-3">
            {latest && previous ? (
              <li className="rounded-2xl border border-border bg-background p-4">
                <p className="text-[18px] leading-relaxed font-semibold text-foreground">
                  &ldquo;My HbA1c went from {previous.displayValue}% ({previous.dateLabel}) to {latest.displayValue}% (
                  {latest.dateLabel}). What could explain the change?&rdquo;
                </p>
                <LinkArrow href={`/timeline?filter=results&focus=${latest.id}`} className="mt-1">
                  See the HbA1c data
                </LinkArrow>
              </li>
            ) : null}
            <li className="rounded-2xl border border-border bg-background p-4">
              <p className="text-[18px] leading-relaxed font-semibold text-foreground">
                &ldquo;I take metformin, atorvastatin and clopidogrel. Are there any interactions I should know
                about?&rdquo;
              </p>
              <LinkArrow href="/#medicines" className="mt-1">
                See current medicines
              </LinkArrow>
            </li>
            <li className="rounded-2xl border border-border bg-background p-4">
              <p className="text-[18px] leading-relaxed font-semibold text-foreground">
                &ldquo;I had a coronary stent in November 2023 and still take clopidogrel and atorvastatin. Are these
                still right for me?&rdquo;
              </p>
              <LinkArrow href="/interactions/visit-2023-11-14" className="mt-1">
                See the stent visit
              </LinkArrow>
            </li>
            <li className="rounded-2xl border border-border bg-background p-4">
              <p className="text-[18px] leading-relaxed font-semibold text-foreground">
                &ldquo;My last recorded flu vaccine was in October 2025. Is it time for another?&rdquo;
              </p>
              <LinkArrow href="/timeline?filter=vaccines&focus=vaccine-flu-2025" className="mt-1">
                See the vaccine record
              </LinkArrow>
            </li>
          </ol>
          <p className="mt-4 flex items-start gap-2 text-[18px] leading-relaxed text-muted-foreground">
            <CircleAlert className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
            These are questions to ask, not answers. Only your doctor or pharmacist can advise on your medicines.
          </p>
        </section>
      </div>
    </div>
  )
}
