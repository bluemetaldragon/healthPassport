'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Check,
  Clock,
  FileText,
  Info,
  Pencil,
  Pin,
  PinOff,
  Plus,
} from 'lucide-react'
import { PageIntro } from '@/components/page-intro'
import { SectionHeading } from '@/components/section-heading'
import { useHealthPassport } from '@/components/health-passport-provider'
import type { LabResult } from '@/lib/health-data'
import {
  PARAMETER_BY_ID,
  PARAMETER_TODAY_ISO,
  confirmedResults,
  isConfirmed,
  resultsForParameter,
} from '@/lib/parameters'
import { cn } from '@/lib/utils'
import { ParameterChart } from './parameter-chart'
import { ResultStatusPill, ResultValue, changeSummary, formatResultText } from './parameter-bits'

type RangeKey = '6m' | '1y' | 'all'

const CHART_RANGES: { value: RangeKey; label: string; start: string | null }[] = [
  { value: '6m', label: '6 months', start: '2026-06-30' },
  { value: '1y', label: '1 year', start: '2025-12-30' },
  { value: 'all', label: 'All', start: null },
]

const FIELD_INPUT =
  'h-12 w-full rounded-xl border-2 border-input bg-background px-3 text-[18px] font-semibold text-foreground focus:border-input focus:ring-4 focus:ring-accent/30 focus:outline-none'
const FIELD_LABEL = 'block text-[16px] leading-snug font-bold text-foreground'

export function ParameterDetail({ parameterId }: { parameterId: string }) {
  const {
    results,
    trackedParameterIds,
    pinParameter,
    unpinParameter,
    confirmResult,
    addManualResult,
    openDocument,
  } = useHealthPassport()

  const parameter = PARAMETER_BY_ID[parameterId]
  const [range, setRange] = useState<RangeKey>('all')
  const [manualDate, setManualDate] = useState(PARAMETER_TODAY_ISO)
  const [manualValue, setManualValue] = useState('')
  const [manualError, setManualError] = useState<string | null>(null)
  const [manualSaved, setManualSaved] = useState(false)

  const all = useMemo(
    () => (parameter ? resultsForParameter(results, parameterId) : []),
    [results, parameter, parameterId],
  )
  const confirmed = useMemo(() => confirmedResults(results, parameterId), [results, parameterId])
  const waiting = useMemo(() => all.filter((result) => !isConfirmed(result)), [all])

  if (!parameter) {
    return (
      <div className="mx-auto max-w-3xl">
        <Link href="/insights#tracked" className="link-accent inline-flex min-h-12 items-center gap-2">
          <ArrowLeft className="size-5 flex-none" aria-hidden="true" />
          Back to Insights
        </Link>
        <div className="mt-4 rounded-[26px] border-2 border-dashed border-border bg-card px-6 py-10 text-center">
          <h1 className="font-display text-[28px] leading-tight font-bold text-primary">Parameter not found</h1>
          <p className="mx-auto mt-2 max-w-md text-[18px] leading-relaxed text-muted-foreground">
            This parameter is not in your uploaded reports. Choose another one from My tracked parameters.
          </p>
        </div>
      </div>
    )
  }

  const tracked = trackedParameterIds.includes(parameter.id)
  const latest = confirmed[confirmed.length - 1]
  const previous = confirmed[confirmed.length - 2]
  const change = latest && previous ? changeSummary(latest, previous) : null

  const activeRange = CHART_RANGES.find((item) => item.value === range) ?? CHART_RANGES[2]
  const chartResults = confirmed.filter(
    (result) => !activeRange.start || result.dateISO >= activeRange.start,
  )

  const aboveCount = confirmed.filter((result) => result.flag === 'above').length
  const belowCount = confirmed.filter((result) => result.flag === 'below').length
  const outsideCount = aboveCount + belowCount
  const highest = confirmed.length >= 2 ? [...confirmed].sort((a, b) => b.value - a.value)[0] : null
  const lowest = confirmed.length >= 2 ? [...confirmed].sort((a, b) => a.value - b.value)[0] : null
  const labs = Array.from(
    new Set(all.filter((result) => result.source !== 'manual').map((result) => result.lab)),
  )
  const descending = [...all].reverse()
  const hasConverted = all.some((result) => result.originalValue && result.originalUnit)

  const openReport = (result: LabResult) => {
    if (!result.file) return
    openDocument({
      src: result.file,
      title: `${parameter.name} lab report — ${result.dateLabel}`,
      subtitle: `${result.lab} · ${result.displayValue} ${result.unit}`,
    })
  }

  const handleManualSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setManualSaved(false)
    if (!manualDate) {
      setManualError('Choose the date the sample was collected.')
      return
    }
    if (manualDate > PARAMETER_TODAY_ISO) {
      setManualError('Choose a date on or before 30 Dec 2026.')
      return
    }
    const value = Number(manualValue)
    if (!manualValue.trim() || !Number.isFinite(value) || value <= 0) {
      setManualError('Enter a value greater than zero.')
      return
    }
    const created = addManualResult({ parameterId: parameter.id, dateISO: manualDate, value })
    if (!created) {
      setManualError('That result could not be added. Check the date and value and try again.')
      return
    }
    setManualError(null)
    setManualValue('')
    setManualSaved(true)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/insights#tracked" className="link-accent inline-flex min-h-12 items-center gap-2">
        <ArrowLeft className="size-5 flex-none" aria-hidden="true" />
        Tracked parameters
      </Link>

      <PageIntro
        className="mt-2 mb-5 sm:mb-6"
        kicker={`${parameter.group} · Tracked parameter`}
        title={parameter.name}
        description={`${parameter.about} Every point and row links back to the original report.`}
        actions={
          <button
            type="button"
            onClick={() => (tracked ? unpinParameter(parameter.id) : pinParameter(parameter.id))}
            className={tracked ? 'btn-secondary' : 'btn-primary'}
          >
            {tracked ? (
              <PinOff className="size-5" strokeWidth={2.3} aria-hidden="true" />
            ) : (
              <Pin className="size-5" strokeWidth={2.3} aria-hidden="true" />
            )}
            {tracked ? 'Unpin from Insights' : 'Pin to tracked parameters'}
          </button>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-4 sm:px-5">
        <span className="mt-0.5 grid size-10 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary">
          <Info className="size-5" strokeWidth={2.3} aria-hidden="true" />
        </span>
        <p className="text-[18px] leading-relaxed text-foreground">
          <strong className="font-bold">This page describes changes only.</strong> It does not diagnose or advise. Talk
          to your doctor or pharmacist about what the results mean for you.
        </p>
      </div>

      <div className="space-y-5">
        <section
          aria-labelledby="parameter-summary-heading"
          className="rounded-[26px] border border-border bg-card p-5 sm:p-6"
        >
          <SectionHeading
            icon={FileText}
            title="Latest confirmed result"
            id="parameter-summary-heading"
            meta={
              latest
                ? `${latest.lab} · ${latest.dateLabel}`
                : 'No confirmed results are on file for this parameter yet.'
            }
            action={latest ? <ResultStatusPill result={latest} size="md" /> : undefined}
          />

          {latest ? (
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <ResultValue result={latest} className="text-[48px] sm:text-[56px]" />
                {latest.originalValue && latest.originalUnit ? (
                  <p className="mt-2 text-[18px] leading-snug text-muted-foreground">
                    Converted from <strong className="font-bold text-foreground">{latest.originalValue} {latest.originalUnit}</strong>{' '}
                    on the original report.
                  </p>
                ) : null}
              </div>
              <div className="min-w-0 text-left sm:text-right">
                <p className="text-[18px] leading-relaxed text-foreground">
                  {confirmed.length === 1
                    ? '1 result so far'
                    : `${confirmed.length} confirmed results · ${all[0].shortDate} – ${latest.shortDate}`}
                </p>
                <p className="text-[16px] leading-snug font-semibold text-muted-foreground">
                  Lab reference range: {latest.refLabel}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[18px] leading-relaxed text-muted-foreground">
              Confirmed results will appear here once they are added to your record.
            </p>
          )}

          {change && previous ? (
            <p className="mt-4 border-t border-border pt-4 text-[18px] leading-relaxed text-foreground">
              <strong className="font-bold">{change.readout}</strong> — from {formatResultText(previous)}{' '}
              <span className="text-muted-foreground">({previous.dateLabel})</span>.
            </p>
          ) : confirmed.length === 1 ? (
            <p className="mt-4 border-t border-border pt-4 text-[18px] leading-relaxed text-muted-foreground">
              1 result so far, so there is no change to compare yet.
            </p>
          ) : null}
        </section>

        <section
          aria-labelledby="parameter-chart-heading"
          className="rounded-[26px] border border-border bg-card p-5 sm:p-6"
        >
          <SectionHeading
            icon={FileText}
            title="Results over time"
            id="parameter-chart-heading"
            meta="Confirmed results only. Tap a point to open its original report."
          />

          <div
            role="group"
            aria-label="Choose a time range for the chart"
            className="mb-4 flex flex-wrap gap-2"
          >
            {CHART_RANGES.map((item) => {
              const active = item.value === range
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRange(item.value)}
                  className={cn(
                    'inline-flex min-h-12 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-[18px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                    active
                      ? 'border-primary bg-accent-soft text-primary'
                      : 'border-input bg-background text-foreground hover:underline',
                  )}
                >
                  {active ? <Check className="size-5 flex-none" strokeWidth={3} aria-hidden="true" /> : null}
                  {item.label}
                </button>
              )
            })}
          </div>

          {confirmed.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-border bg-background px-5 py-8 text-center">
              <p className="font-display text-[21px] font-bold text-primary">No confirmed results yet</p>
              <p className="mt-2 text-[18px] leading-relaxed text-muted-foreground">
                Chart lines appear when at least two results are confirmed.
              </p>
            </div>
          ) : confirmed.length === 1 ? (
            <div className="rounded-2xl border-2 border-dashed border-border bg-background px-5 py-8 text-center">
              <p className="font-display text-[24px] font-bold text-primary">1 result so far</p>
              <p className="mx-auto mt-2 max-w-md text-[18px] leading-relaxed text-muted-foreground">
                {latest ? (
                  <>
                    <strong className="font-bold text-foreground">{formatResultText(latest)}</strong> on{' '}
                    {latest.dateLabel} ({latest.lab}). A trend line appears when a second result is added.
                  </>
                ) : null}
              </p>
            </div>
          ) : chartResults.length < 2 ? (
            <div className="rounded-2xl border-2 border-dashed border-border bg-background px-5 py-8 text-center">
              <p className="font-display text-[21px] font-bold text-primary">
                {chartResults.length === 1 ? '1 result in this period' : 'No results in this period'}
              </p>
              <p className="mx-auto mt-2 max-w-md text-[18px] leading-relaxed text-muted-foreground">
                {chartResults.length === 1
                  ? `There is one confirmed result in the ${activeRange.label.toLowerCase()} view. Choose All to see the trend.`
                  : `No confirmed results fall in the ${activeRange.label.toLowerCase()} view. Choose All to see every result.`}
              </p>
              <button type="button" onClick={() => setRange('all')} className="btn-secondary mt-4">
                Show all results
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-border bg-background p-2 sm:p-4">
                <ParameterChart
                  results={chartResults}
                  parameterName={parameter.name}
                  unit={parameter.unit}
                  onOpenReport={openReport}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-[16px] font-semibold text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-full bg-primary" aria-hidden="true" />
                  Circle: within that lab’s range
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rotate-45 bg-destructive" aria-hidden="true" />
                  Diamond: outside range, marked with the word “Above” or “Below”
                </span>
              </div>
              {labs.length > 1 ? (
                <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">
                  Reference ranges differ by laboratory ({labs.join(' and ')}). Each point and row is checked against the
                  range from the laboratory that ran that test.
                </p>
              ) : null}
              {hasConverted ? (
                <p className="mt-1 text-[16px] leading-relaxed text-muted-foreground">
                  One result on the original report used a different unit and was converted for this chart. The original
                  value and unit are shown beside it in the table.
                </p>
              ) : null}
            </>
          )}

          {waiting.length > 0 ? (
            <div className="mt-4 rounded-2xl border-2 border-caution bg-caution-soft p-4 text-caution">
              <p className="flex items-center gap-2 text-[18px] leading-snug font-bold text-caution">
                <Clock className="size-5 flex-none" strokeWidth={2.4} aria-hidden="true" />
                {waiting.length} {waiting.length === 1 ? 'result' : 'results'} waiting for you to confirm
              </p>
              <p className="mt-1 text-[18px] leading-relaxed text-caution">
                Waiting results stay off the chart until you check them against the original report.
              </p>
              <ul className="mt-3 space-y-2.5">
                {waiting.map((result) => (
                  <li
                    key={result.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-caution bg-background px-4 py-3 text-foreground"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-[19px] leading-tight font-bold tabular-nums">
                        {result.displayValue} {result.unit}
                        <span className="ml-2 text-[16px] font-semibold text-muted-foreground">{result.dateLabel}</span>
                      </p>
                      <p className="mt-0.5 text-[16px] leading-snug text-muted-foreground">
                        {result.lab} · Reference {result.refLabel}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.file ? (
                        <button type="button" onClick={() => openReport(result)} className="btn-secondary">
                          <FileText className="size-5" aria-hidden="true" />
                          Original
                        </button>
                      ) : null}
                      <button type="button" onClick={() => confirmResult(result.id)} className="btn-primary">
                        <Check className="size-5" strokeWidth={2.8} aria-hidden="true" />
                        Confirm result
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section
          aria-labelledby="parameter-table-heading"
          className="rounded-[26px] border border-border bg-card p-5 sm:p-6"
        >
          <SectionHeading
            icon={FileText}
            title={`All ${parameter.name} results`}
            id="parameter-table-heading"
            meta="Newest first · each row uses the reference range from the laboratory that ran that test"
          />

          <div className="overflow-x-auto rounded-2xl border border-border bg-background">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="text-[16px] font-bold text-muted-foreground">
                  <th scope="col" className="px-2.5 py-3 font-bold">Date</th>
                  <th scope="col" className="px-2.5 py-3 font-bold">Value</th>
                  <th scope="col" className="px-2.5 py-3 font-bold">Unit</th>
                  <th scope="col" className="px-2.5 py-3 font-bold">Lab</th>
                  <th scope="col" className="px-2.5 py-3 font-bold">Lab reference range</th>
                  <th scope="col" className="px-2.5 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {descending.map((result) => {
                  const manual = result.source === 'manual'
                  const waitingRow = !isConfirmed(result)
                  return (
                    <tr key={result.id} className="relative border-t border-border align-top">
                      <td className="px-2.5 py-3">
                        {result.file ? (
                          <button
                            type="button"
                            onClick={() => openReport(result)}
                            className="inline-flex min-h-12 items-center gap-1.5 text-left text-[18px] font-bold text-foreground underline decoration-accent decoration-2 underline-offset-4 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {result.dateLabel}
                            <span className="sr-only">— open the original report</span>
                          </button>
                        ) : (
                          <span className="inline-flex min-h-12 items-center text-[18px] font-bold text-foreground">
                            {result.dateLabel}
                          </span>
                        )}
                        {manual ? (
                          <span className="mt-0.5 flex items-center gap-1.5 text-[16px] leading-snug font-bold text-muted-foreground">
                            <Pencil className="size-4 flex-none" aria-hidden="true" />
                            Entered by you
                          </span>
                        ) : (
                          <span className="mt-0.5 block text-[16px] leading-snug text-muted-foreground">
                            {waitingRow ? 'Uploaded report' : 'Lab report'}
                          </span>
                        )}
                      </td>
                      <td className="px-2.5 py-3">
                        <span className="inline-flex min-h-12 items-center font-display text-[21px] leading-tight font-bold text-foreground tabular-nums">
                          {result.displayValue}
                        </span>
                        {result.originalValue && result.originalUnit ? (
                          <span className="block text-[16px] leading-snug text-muted-foreground">
                            Converted from{' '}
                            <strong className="font-bold text-foreground">
                              {result.originalValue} {result.originalUnit}
                            </strong>
                          </span>
                        ) : null}
                      </td>
                      <td className="px-2.5 py-3 text-[18px] text-foreground">{result.unit}</td>
                      <td className="px-2.5 py-3 text-[18px] text-foreground">{result.lab}</td>
                      <td className="px-2.5 py-3 text-[18px] text-foreground">{result.refLabel}</td>
                      <td className="px-2.5 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={waitingRow ? undefined : 'whitespace-nowrap'}>
                            <ResultStatusPill result={result} />
                          </span>
                          {waitingRow ? (
                            <button
                              type="button"
                              onClick={() => confirmResult(result.id)}
                              className="relative z-10 inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-primary bg-primary px-3 py-1.5 text-[16px] leading-tight font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                              Confirm
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
            {waiting.length > 0
              ? 'Rows marked “Waiting for you to confirm” are shown for reference and stay off the chart until confirmed. '
              : ''}
            Rows marked “Entered by you” were typed in by hand and are not from a laboratory report. Tapping a row with a
            lab report opens the original document.
          </p>
        </section>

        <section
          aria-labelledby="parameter-changes-heading"
          className="rounded-[26px] border border-border bg-card p-5 sm:p-6"
        >
          <SectionHeading
            icon={Info}
            title="What the results show"
            id="parameter-changes-heading"
            meta="Descriptions of the recorded values only"
          />
          <ul className="divide-y divide-border text-[18px] leading-relaxed text-foreground">
            <li className="pb-3">
              {confirmed.length === 0
                ? 'No confirmed results are on file yet.'
                : confirmed.length === 1
                  ? `1 confirmed result is on file: ${formatResultText(latest)} on ${latest.dateLabel} (${latest.lab}).`
                  : `${confirmed.length} confirmed results are on file, from ${confirmed[0].dateLabel} to ${latest.dateLabel}.`}
            </li>
            {confirmed.length >= 2 ? (
              <li className="py-3">
                {outsideCount === 0
                  ? 'All confirmed results are within the reference range from the laboratory that ran each test.'
                  : `${outsideCount} of ${confirmed.length} confirmed results are outside the reference range from the laboratory that ran the test (${aboveCount} above${belowCount > 0 ? `, ${belowCount} below` : ''}).`}
              </li>
            ) : null}
            {highest && lowest && confirmed.length >= 2 ? (
              <li className="py-3">
                The highest confirmed result is <strong className="font-bold">{formatResultText(highest)}</strong> (
                {highest.dateLabel}). The lowest is <strong className="font-bold">{formatResultText(lowest)}</strong> (
                {lowest.dateLabel}).
              </li>
            ) : null}
            {change && previous ? (
              <li className="py-3">
                The latest confirmed result is <strong className="font-bold">{formatResultText(latest)}</strong> (
                {latest.dateLabel}).{' '}
                {change.direction === 'same'
                  ? 'It is the same as'
                  : `That is ${change.amount} ${change.direction} than`}{' '}
                the previous result of {formatResultText(previous)} ({previous.dateLabel}).
              </li>
            ) : null}
            {labs.length > 1 ? (
              <li className="py-3">
                Results come from {labs.length} laboratories: {labs.join(' and ')}. Each result uses the reference range
                from the laboratory that ran that test.
              </li>
            ) : null}
            {waiting.length > 0 ? (
              <li className="pt-3">
                {waiting.length} {waiting.length === 1 ? 'result is' : 'results are'} waiting for you to confirm and{' '}
                {waiting.length === 1 ? 'is' : 'are'} not counted on the chart.
              </li>
            ) : null}
          </ul>
          <p className="mt-4 flex items-start gap-2 border-t border-border pt-4 text-[18px] leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
            These lines describe changes in your recorded results. They are not a diagnosis or advice.
          </p>
        </section>

        <section
          aria-labelledby="manual-result-heading"
          className="rounded-[26px] border border-border bg-card p-5 sm:p-6"
        >
          <SectionHeading
            icon={Pencil}
            title="Add a result by hand"
            id="manual-result-heading"
            meta="For a value from a paper report. It will be labelled “Entered by you”."
          />
          <form onSubmit={handleManualSubmit} noValidate className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
            <div>
              <label htmlFor="manual-result-date" className={FIELD_LABEL}>
                Date of sample
              </label>
              <input
                id="manual-result-date"
                type="date"
                value={manualDate}
                max={PARAMETER_TODAY_ISO}
                onChange={(event) => setManualDate(event.target.value)}
                className={cn('mt-1.5', FIELD_INPUT)}
              />
            </div>
            <div>
              <label htmlFor="manual-result-value" className={FIELD_LABEL}>
                Value in {parameter.unit}
              </label>
              <input
                id="manual-result-value"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={manualValue}
                onChange={(event) => {
                  setManualValue(event.target.value)
                  setManualSaved(false)
                }}
                placeholder="e.g. 7.2"
                className={cn('mt-1.5', FIELD_INPUT)}
              />
            </div>
            <button type="submit" className="btn-primary">
              <Plus className="size-5" strokeWidth={2.6} aria-hidden="true" />
              Add result
            </button>
          </form>

          {manualError ? (
            <p
              role="alert"
              className="mt-3 rounded-xl border-2 border-destructive bg-background px-4 py-3 text-[18px] font-semibold text-destructive"
            >
              {manualError}
            </p>
          ) : null}
          {manualSaved ? (
            <p
              role="status"
              className="mt-3 flex items-start gap-2 rounded-xl border-2 border-primary bg-background px-4 py-3 text-[18px] font-semibold text-foreground"
            >
              <Check className="mt-0.5 size-5 flex-none text-primary" strokeWidth={2.8} aria-hidden="true" />
              Result added and labelled “Entered by you”. It appears in the table above and is checked against the
              reference range from your most recent lab result for this parameter.
            </p>
          ) : null}

          <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
            Hand-entered results use the reference range from your most recent lab result for this parameter. They have
            no original report.
          </p>
        </section>
      </div>
    </div>
  )
}
