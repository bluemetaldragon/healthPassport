'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  CircleAlert,
  FileText,
  Lock,
  Maximize2,
  Pencil,
  ScanLine,
} from 'lucide-react'
import { PageIntro } from '@/components/page-intro'
import { StatusPill } from '@/components/status-pill'
import { useHealthPassport } from '@/components/health-passport-provider'
import { SAMPLE_UPLOAD, UPLOADED_RESULT_ID, type LabResult, type UploadDraftField } from '@/lib/health-data'
import { parseDisplayDate, parseNumeric } from '@/lib/format'
import { cn } from '@/lib/utils'

type Resolution = 'confirmed' | 'edited'

const FIELD_INPUT =
  'h-12 w-full rounded-xl border-2 border-input bg-background px-3 text-[18px] font-semibold text-foreground focus:border-input focus:ring-4 focus:ring-accent/30 focus:outline-none'

function buildResultFromFields(fields: UploadDraftField[]): LabResult {
  const get = (key: string) => fields.find((field) => field.key === key)?.value ?? ''
  const parsedDate = parseDisplayDate(get('date')) ?? {
    dateISO: '2026-11-28',
    dateLabel: '28 Nov 2026',
    shortDate: 'Nov ’26',
  }
  const parsedValue = parseNumeric(get('hba1c')) ?? 7.0
  const value = Math.min(30, Math.max(0.1, parsedValue))

  return {
    id: UPLOADED_RESULT_ID,
    parameterId: 'hba1c',
    marker: 'HbA1c',
    value,
    displayValue: value.toFixed(1),
    unit: '%',
    dateISO: parsedDate.dateISO,
    dateLabel: parsedDate.dateLabel,
    shortDate: parsedDate.shortDate,
    refLow: 4,
    refHigh: 5.6,
    refLabel: '4.0–5.6%',
    flag: value > 5.6 ? 'above' : 'within',
    lab: get('lab') || 'Northside Laboratories',
    file: SAMPLE_UPLOAD.fileSrc,
    ordering: get('ordering') || 'Dr Elena Vasquez',
    note: 'Added by you from an uploaded lab report. The reference range is from Northside Laboratories; it is not a personal target.',
    source: 'upload',
  }
}

export function UploadClient() {
  const { results, addUploadedResult, openDocument } = useHealthPassport()
  const existing = results.find((r) => r.id === UPLOADED_RESULT_ID)
  const [fields, setFields] = useState<UploadDraftField[]>(SAMPLE_UPLOAD.fields)
  const [resolved, setResolved] = useState<Record<string, Resolution>>({})
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [added, setAdded] = useState(Boolean(existing))
  const [justAdded, setJustAdded] = useState(false)
  const [addedResult, setAddedResult] = useState<LabResult | null>(existing ?? null)

  const uncertain = useMemo(() => fields.filter((field) => field.confidence === 'check'), [fields])
  const unresolved = uncertain.filter((field) => !resolved[field.key])
  const canConfirm = unresolved.length === 0 && !editingKey

  const startEdit = (field: UploadDraftField) => {
    setEditingKey(field.key)
    setEditValue(field.value)
  }

  const saveEdit = (key: string) => {
    const next = editValue.trim()
    if (!next) return
    setFields((prev) => prev.map((field) => (field.key === key ? { ...field, value: next } : field)))
    setResolved((prev) => ({ ...prev, [key]: 'edited' }))
    setEditingKey(null)
  }

  const markResolved = (key: string) => {
    setResolved((prev) => ({ ...prev, [key]: 'confirmed' }))
    setEditingKey(null)
  }

  const handleConfirm = () => {
    if (!canConfirm) return
    const result = buildResultFromFields(fields)
    addUploadedResult(result)
    setAddedResult(result)
    setAdded(true)
    setJustAdded(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openOriginal = () =>
    openDocument({
      src: SAMPLE_UPLOAD.fileSrc,
      title: SAMPLE_UPLOAD.fileTitle,
      subtitle: SAMPLE_UPLOAD.fileSubtitle,
    })

  if (added && addedResult) {
    return (
      <div className="mx-auto max-w-2xl">
        <section className="rise-in rounded-[26px] border border-border bg-card p-6 text-center sm:p-9">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-safe-soft text-primary">
            <CheckCircle2 className="size-8" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <p className="mt-5 text-[18px] leading-snug font-bold text-primary">
            {justAdded ? 'Added to your record' : 'Already in your record'}
          </p>
          <h1 className="mt-1.5 font-display text-[34px] leading-tight font-bold text-balance text-primary sm:text-[44px]">
            HbA1c result added
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[19px] leading-relaxed text-pretty text-muted-foreground">
            The result collected on {addedResult.dateLabel} is now in your Timeline and in the HbA1c trend in Insights.
          </p>

          <div className="mx-auto mt-6 flex max-w-sm items-center justify-between gap-4 rounded-2xl border border-border bg-background p-4 text-left">
            <div>
              <p className="text-[16px] leading-snug font-semibold text-muted-foreground">HbA1c</p>
              <p className="mt-1 font-display text-[38px] leading-none font-bold text-primary tabular-nums">
                {addedResult.displayValue}%
              </p>
            </div>
            <div className="text-right">
              <p className="text-[16px] leading-snug font-semibold text-muted-foreground">Collected</p>
              <p className="mt-1 text-[18px] leading-snug font-bold text-foreground">{addedResult.dateLabel}</p>
              <StatusPill
                tone={addedResult.flag === 'above' ? 'danger' : 'ok'}
                icon={addedResult.flag === 'above' ? ArrowUp : Check}
                className="mt-2"
              >
                {addedResult.flag === 'above' ? 'Above range' : 'Within range'}
              </StatusPill>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link href={`/timeline?filter=results&focus=${addedResult.id}`} className="btn-primary">
              See it in Timeline
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link href="/insights/parameter/hba1c" className="btn-secondary">
              See HbA1c in Insights
            </Link>
          </div>
          <p className="mt-4 text-[18px] text-muted-foreground">
            Added by you · 30 Dec 2026 · checked against the original
          </p>
        </section>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageIntro
        kicker="Upload & review"
        title="Check before it joins your record"
        description="The AI read this document and drafted the fields. Compare them with the original — nothing is saved to your record until you confirm."
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2.5 text-[18px] font-semibold text-foreground">
          <ScanLine className="size-5 flex-none text-primary" aria-hidden="true" />
          <span>
            Pending upload <span className="text-muted-foreground">· {SAMPLE_UPLOAD.fileName}</span>
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-caution bg-caution-strong px-3 py-1.5 text-[16px] leading-tight font-bold text-caution">
          <CircleAlert className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
          {unresolved.length === 0 ? 'All marked fields checked' : `${unresolved.length} ${unresolved.length === 1 ? 'field' : 'fields'} to check`}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start lg:gap-6">
        <section aria-labelledby="original-heading" className="lg:sticky lg:top-28">
          <div className="rounded-[26px] border border-border bg-card p-4 sm:p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="original-heading" className="font-display text-[23px] leading-tight font-bold text-primary">
                  Original document
                </h2>
                <p className="mt-1 text-[18px] leading-snug text-muted-foreground">{SAMPLE_UPLOAD.fileMeta}</p>
              </div>
              <span className="inline-flex flex-none items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[16px] leading-tight font-bold text-foreground">
                <FileText className="size-4 flex-none" aria-hidden="true" />1 page
              </span>
            </div>

            <button
              type="button"
              onClick={openOriginal}
              aria-label={`Open original document full screen: ${SAMPLE_UPLOAD.fileTitle}`}
              className="group relative block w-full overflow-hidden rounded-[18px] border border-border bg-border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SAMPLE_UPLOAD.fileSrc}
                alt="Lab report from Northside Laboratories dated 28 Nov 2026 showing HbA1c 7.0%"
                className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.012]"
              />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-[16px] leading-tight font-bold text-primary-foreground">
                <Maximize2 className="size-4 flex-none" aria-hidden="true" />
                Tap to open &amp; zoom
              </span>
            </button>

            <p className="mt-3 text-[18px] leading-relaxed text-muted-foreground">
              This is the original as uploaded. The drafted fields on the right come only from what is visible here.
            </p>
          </div>
        </section>

        <section aria-labelledby="draft-heading" className="rounded-[26px] border border-border bg-card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className="grid size-11 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary"
                aria-hidden="true"
              >
                <ScanLine className="size-6" strokeWidth={2.1} />
              </span>
              <div>
                <h2 id="draft-heading" className="font-display text-[24px] leading-tight font-bold text-primary">
                  AI-drafted fields
                </h2>
                <p className="mt-1 text-[18px] leading-snug text-muted-foreground">
                  Compare each value with the original. Marked fields need your eyes.
                </p>
              </div>
            </div>
          </div>

          <ul className="space-y-2.5">
            {fields.map((field) => {
              const uncertainField = field.confidence === 'check'
              const resolution = resolved[field.key]
              const isEditing = editingKey === field.key
              const needsCheck = uncertainField && !resolution

              return (
                <li
                  key={field.key}
                  className={cn(
                    'rounded-2xl border-2 p-4 transition-colors',
                    needsCheck
                      ? 'border-caution bg-caution-soft'
                      : resolution
                        ? 'border-primary bg-background'
                        : 'border-border bg-background',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={isEditing ? `field-${field.key}` : undefined}
                          className="text-[16px] leading-snug font-bold text-foreground"
                        >
                          {field.label}
                        </label>
                        {uncertainField && !resolution ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-caution bg-caution-strong px-3 py-1 text-[16px] leading-tight font-bold text-caution">
                            <CircleAlert className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
                            Check
                          </span>
                        ) : null}
                        {resolution ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-soft px-3 py-1 text-[16px] leading-tight font-bold text-primary">
                            {resolution === 'edited' ? (
                              <Pencil className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
                            ) : (
                              <CheckCircle2 className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
                            )}
                            {resolution === 'edited' ? 'Edited by you' : 'Checked by you'}
                          </span>
                        ) : null}
                      </div>

                      {isEditing ? (
                        <div className="mt-2">
                          <input
                            id={`field-${field.key}`}
                            value={editValue}
                            onChange={(event) => setEditValue(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                if (event.nativeEvent.isComposing || event.keyCode === 229) return
                                event.preventDefault()
                                saveEdit(field.key)
                              }
                              if (event.key === 'Escape') setEditingKey(null)
                            }}
                            className={FIELD_INPUT}
                            aria-describedby={field.hint ? `hint-${field.key}` : undefined}
                            autoFocus
                          />
                          <div className="mt-2 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(field.key)}
                              disabled={!editValue.trim()}
                              className="btn-primary px-4"
                            >
                              Save change
                            </button>
                            <button type="button" onClick={() => setEditingKey(null)} className="btn-secondary px-4">
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 font-display text-[22px] leading-tight font-bold text-foreground">
                          {field.value}
                        </p>
                      )}

                      {field.hint && needsCheck && !isEditing ? (
                        <p id={`hint-${field.key}`} className="mt-1.5 text-[18px] leading-snug text-caution">
                          {field.hint}
                        </p>
                      ) : null}
                    </div>

                    {uncertainField && resolution && !isEditing ? (
                      <button
                        type="button"
                        onClick={() => startEdit(field)}
                        className="btn-secondary flex-none px-4"
                        aria-label={`Edit ${field.label}`}
                      >
                        <Pencil className="size-5" aria-hidden="true" />
                        Edit
                      </button>
                    ) : null}
                  </div>

                  {needsCheck && !isEditing ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => markResolved(field.key)}
                        className="btn-primary px-4"
                      >
                        <Check className="size-5" strokeWidth={2.8} aria-hidden="true" />
                        Looks right
                      </button>
                      <button type="button" onClick={() => startEdit(field)} className="btn-secondary px-4">
                        <Pencil className="size-5" aria-hidden="true" />
                        Edit
                      </button>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>

          <div className="mt-5 rounded-2xl border border-border bg-background p-4">
            <p className="flex items-start gap-2 text-[18px] leading-relaxed text-muted-foreground">
              <Lock className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
              Nothing joins your record until you confirm. Once confirmed, this result appears in Timeline and Insights.
            </p>
            <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/timeline" className="btn-secondary">
                Discard
              </Link>
              <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
                <button type="button" onClick={handleConfirm} disabled={!canConfirm} className="btn-primary">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                  Confirm &amp; add to record
                </button>
                {unresolved.length > 0 ? (
                  <p className="text-[18px] leading-snug font-semibold text-caution sm:text-right">
                    Check {unresolved.length} marked {unresolved.length === 1 ? 'field' : 'fields'} to continue
                  </p>
                ) : (
                  <p className="text-[18px] leading-snug font-semibold text-primary sm:text-right">Ready to add</p>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
