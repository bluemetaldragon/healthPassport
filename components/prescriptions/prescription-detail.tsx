'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  CircleAlert,
  ImagePlus,
  Maximize2,
  Pencil,
  RefreshCw,
  ScanLine,
  Trash2,
} from 'lucide-react'
import { PageIntro } from '@/components/page-intro'
import { SectionHeading } from '@/components/section-heading'
import { StatusPill } from '@/components/status-pill'
import { useHealthPassport } from '@/components/health-passport-provider'
import type { PrescriptionMeta, RxDraftField } from '@/lib/health-data'
import { cn } from '@/lib/utils'

const RELATED_VISITS: Partial<Record<PrescriptionMeta['id'], { href: string; label: string }>> = {
  'metformin-renewal': {
    href: '/interactions/visit-2026-11-12',
    label: 'Annual diabetes review · 12 Nov 2026',
  },
  'clopidogrel-2023': {
    href: '/interactions/visit-2023-11-14',
    label: 'Coronary angiogram and stent · 14 Nov 2023',
  },
  'atorvastatin-2023': {
    href: '/interactions/visit-2023-11-14',
    label: 'Coronary angiogram and stent · 14 Nov 2023',
  },
}

const SAMPLE_BOX_PHOTO = '/documents/metformin-box.png'

const FIELD_INPUT =
  'h-12 w-full rounded-xl border-2 border-input bg-background px-3 text-[18px] font-semibold text-foreground focus:border-input focus:ring-4 focus:ring-accent/30 focus:outline-none'
const FIELD_LABEL = 'text-[16px] leading-snug font-bold text-foreground'

export function PrescriptionDetail({ meta }: { meta: PrescriptionMeta }) {
  const {
    metforminFields,
    metforminConfirmed,
    metforminEditedKeys,
    confirmMetformin,
    saveMetforminEdits,
    medicineBoxPhoto,
    setMedicineBoxPhoto,
    openDocument,
    notify,
  } = useHealthPassport()

  const isMetformin = meta.id === 'metformin-renewal'
  const isUnreadable = meta.status === 'unreadable'
  const isConfirmed = isMetformin ? metforminConfirmed : meta.status === 'confirmed'
  const fields = isMetformin ? metforminFields : meta.fields
  const editedKeys = isMetformin ? metforminEditedKeys : []

  const [editing, setEditing] = useState(false)
  const [draftFields, setDraftFields] = useState<RxDraftField[]>(fields)
  const [draftEditedKeys, setDraftEditedKeys] = useState<string[]>(editedKeys)

  const [tryingAgain, setTryingAgain] = useState(false)
  const [tryAgainNote, setTryAgainNote] = useState<string | null>(null)
  const tryAgainTimer = useRef<number | null>(null)

  const [manualOpen, setManualOpen] = useState(false)
  const [manualSaved, setManualSaved] = useState(false)
  const [manualFields, setManualFields] = useState({
    medicine: '',
    strength: '',
    directions: '',
    date: meta.dateLabel,
  })

  const fileInputRef = useRef<HTMLInputElement>(null)
  const relatedVisit = RELATED_VISITS[meta.id]

  useEffect(() => {
    return () => {
      if (tryAgainTimer.current) window.clearTimeout(tryAgainTimer.current)
    }
  }, [])

  const openViewer = () =>
    openDocument({
      src: meta.file,
      title: `${meta.title} — original prescription`,
      subtitle: `${meta.dateLabel} · ${meta.prescriber}`,
    })

  const beginEdit = () => {
    setDraftFields(metforminFields.map((field) => ({ ...field })))
    setDraftEditedKeys(metforminEditedKeys)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setDraftFields(metforminFields)
    setDraftEditedKeys(metforminEditedKeys)
  }

  const saveEdit = () => {
    const changed = draftFields.filter(
      (field, index) => field.value.trim() !== (metforminFields[index]?.value ?? '').trim(),
    )
    if (changed.some((field) => !field.value.trim())) {
      notify('Fields cannot be empty. Fill in each field or cancel.', 'caution')
      return
    }
    const changedKeys = changed.map((field) => field.key)
    const updatedFields = draftFields.map((field) =>
      changedKeys.includes(field.key) ? { ...field, confidence: 'high' as const, hint: undefined } : field,
    )
    const nextEdited = Array.from(new Set([...draftEditedKeys, ...changedKeys]))
    saveMetforminEdits(updatedFields, nextEdited)
    setEditing(false)
  }

  const handleTryAgain = () => {
    if (tryingAgain) return
    setTryAgainNote(null)
    setTryingAgain(true)
    tryAgainTimer.current = window.setTimeout(() => {
      setTryingAgain(false)
      setTryAgainNote(
        'Still unable to read it. The handwriting is not clear enough to add text safely — you can add the details by hand or keep the image as it is.',
      )
    }, 1600)
  }

  const handlePhotoFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      notify('Choose an image file for the medicine box photo.', 'caution')
      return
    }
    const url = URL.createObjectURL(file)
    setMedicineBoxPhoto(url)
    event.target.value = ''
  }

  const useSamplePhoto = () => {
    setMedicineBoxPhoto(SAMPLE_BOX_PHOTO)
  }

  const removePhoto = () => {
    if (medicineBoxPhoto?.startsWith('blob:')) URL.revokeObjectURL(medicineBoxPhoto)
    setMedicineBoxPhoto(null)
    notify('Medicine box photo removed.', 'info')
  }

  const saveManual = () => {
    if (!manualFields.medicine.trim() || !manualFields.directions.trim()) return
    setManualSaved(true)
    setManualOpen(false)
    notify('Details added by hand. The original image is still stored.')
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/timeline?filter=prescriptions" className="link-accent inline-flex min-h-12 items-center gap-2">
          <ArrowLeft className="size-5 flex-none" aria-hidden="true" />
          All prescriptions
        </Link>
        {relatedVisit ? (
          <Link href={relatedVisit.href} className="link-accent inline-flex min-h-12 items-center gap-1.5 text-left">
            Linked visit · {relatedVisit.label}
          </Link>
        ) : null}
      </div>

      <PageIntro
        className="mt-2 mb-5 sm:mb-6"
        kicker={`Prescription · ${meta.dateLabel}`}
        title={meta.title}
        description={meta.summary}
      />

      <section aria-label="Original prescription" className="mb-5">
        <button
          type="button"
          onClick={openViewer}
          aria-label={`Open the original prescription full screen: ${meta.title}`}
          className="group relative flex h-[430px] w-full items-center justify-center overflow-hidden rounded-[26px] border border-border bg-border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-[540px] sm:p-5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={meta.file}
            alt={`Original uploaded prescription: ${meta.title}, ${meta.dateLabel}`}
            className="h-full w-auto max-w-full rounded-md object-contain shadow-[0_18px_44px_rgba(47,37,58,0.22)] transition-transform duration-300 group-hover:scale-[1.012]"
          />
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-2 text-[16px] leading-tight font-bold text-foreground">
            <ScanLine className="size-4 flex-none text-primary" aria-hidden="true" />
            Original document
          </span>
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-[16px] leading-tight font-bold text-primary-foreground">
            <Maximize2 className="size-4 flex-none" aria-hidden="true" />
            Tap to open &amp; zoom
          </span>
        </button>
        <p className="mt-2.5 text-[18px] leading-snug text-muted-foreground">
          1 page · {meta.dateLabel} · {meta.prescriber}. Tap the image to open it full screen; pinch or use the + and −
          buttons to zoom.
        </p>
      </section>

      {isUnreadable ? (
        <>
          <section
            aria-labelledby="unreadable-heading"
            className="rounded-[26px] border-2 border-caution bg-caution-soft p-5 text-caution sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="grid size-11 flex-none place-items-center rounded-[12px] border-2 border-caution bg-caution-strong text-caution"
                  aria-hidden="true"
                >
                  <ScanLine className="size-6" strokeWidth={2.1} />
                </span>
                <div>
                  <h2 id="unreadable-heading" className="font-display text-[25px] leading-tight font-bold text-caution">
                    We couldn’t read this prescription
                  </h2>
                  <p className="mt-1 text-[18px] leading-snug text-caution">
                    Handwritten in Tokyo · uploaded 20 Oct 2025
                  </p>
                </div>
              </div>
              <StatusPill tone="caution" icon={CircleAlert} size="md">
                Image only
              </StatusPill>
            </div>

            <p className="mt-4 text-[18px] leading-relaxed text-caution">
              The medicine name, strength and directions are handwritten in a way the AI could not read safely. No text
              has been added to your record — only the original image is stored.
            </p>

            {tryAgainNote ? (
              <p
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-2xl border-2 border-caution bg-background px-4 py-3 text-[18px] leading-relaxed font-semibold text-caution"
              >
                <CircleAlert className="mt-0.5 size-5 flex-none text-caution" aria-hidden="true" />
                {tryAgainNote}
              </p>
            ) : null}

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button type="button" onClick={handleTryAgain} disabled={tryingAgain || manualSaved} className="btn-secondary">
                <RefreshCw className={cn('size-5', tryingAgain && 'animate-spin')} aria-hidden="true" />
                {tryingAgain ? 'Reading the image…' : 'Try reading again'}
              </button>
              {!manualSaved ? (
                <button
                  type="button"
                  onClick={() => setManualOpen((prev) => !prev)}
                  aria-expanded={manualOpen}
                  className="btn-primary"
                >
                  <Pencil className="size-5" aria-hidden="true" />
                  {manualOpen ? 'Close manual entry' : 'Add details by hand'}
                </button>
              ) : null}
            </div>

            {manualOpen && !manualSaved ? (
              <div className="mt-4 rounded-2xl border border-border bg-background p-4 text-foreground sm:p-5">
                <p className="text-[18px] leading-relaxed text-muted-foreground">
                  Type what you can read from the original. These words are marked as added by you, not read by AI.
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="manual-medicine" className={FIELD_LABEL}>
                      Medicine
                    </label>
                    <input
                      id="manual-medicine"
                      value={manualFields.medicine}
                      onChange={(event) => setManualFields((prev) => ({ ...prev, medicine: event.target.value }))}
                      className={cn('mt-1.5', FIELD_INPUT)}
                    />
                  </div>
                  <div>
                    <label htmlFor="manual-strength" className={FIELD_LABEL}>
                      Strength
                    </label>
                    <input
                      id="manual-strength"
                      value={manualFields.strength}
                      onChange={(event) => setManualFields((prev) => ({ ...prev, strength: event.target.value }))}
                      className={cn('mt-1.5', FIELD_INPUT)}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="manual-directions" className={FIELD_LABEL}>
                      Directions
                    </label>
                    <input
                      id="manual-directions"
                      value={manualFields.directions}
                      onChange={(event) => setManualFields((prev) => ({ ...prev, directions: event.target.value }))}
                      className={cn('mt-1.5', FIELD_INPUT)}
                    />
                  </div>
                  <div>
                    <label htmlFor="manual-date" className={FIELD_LABEL}>
                      Date
                    </label>
                    <input
                      id="manual-date"
                      value={manualFields.date}
                      onChange={(event) => setManualFields((prev) => ({ ...prev, date: event.target.value }))}
                      className={cn('mt-1.5', FIELD_INPUT)}
                    />
                  </div>
                </div>
                <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                  <button type="button" onClick={() => setManualOpen(false)} className="btn-secondary">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveManual}
                    disabled={!manualFields.medicine.trim() || !manualFields.directions.trim()}
                    className="btn-primary"
                  >
                    <Check className="size-5" strokeWidth={2.8} aria-hidden="true" />
                    Save hand-entered details
                  </button>
                </div>
              </div>
            ) : null}

            {manualSaved ? (
              <div className="mt-4 rounded-2xl border-2 border-primary bg-background p-4 text-foreground sm:p-5">
                <p className="inline-flex items-center gap-2 rounded-full bg-safe-soft px-3 py-1 text-[16px] leading-tight font-bold text-primary">
                  <CheckCircle2 className="size-4 flex-none" aria-hidden="true" />
                  Added by you · not read by AI
                </p>
                <dl className="mt-3 grid gap-3 text-[18px] sm:grid-cols-2">
                  <div>
                    <dt className="text-[16px] font-semibold text-muted-foreground">Medicine</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{manualFields.medicine}</dd>
                  </div>
                  <div>
                    <dt className="text-[16px] font-semibold text-muted-foreground">Strength</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{manualFields.strength || 'Not entered'}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[16px] font-semibold text-muted-foreground">Directions</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{manualFields.directions}</dd>
                  </div>
                  <div>
                    <dt className="text-[16px] font-semibold text-muted-foreground">Date</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{manualFields.date}</dd>
                  </div>
                </dl>
              </div>
            ) : null}
          </section>
        </>
      ) : (
        <>
          <section aria-labelledby="ai-text-heading" className="rounded-[26px] border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    'grid size-11 flex-none place-items-center rounded-[12px]',
                    isConfirmed ? 'bg-safe-soft text-primary' : 'bg-caution-strong text-caution',
                  )}
                  aria-hidden="true"
                >
                  <ScanLine className="size-6" strokeWidth={2.1} />
                </span>
                <div>
                  <h2 id="ai-text-heading" className="font-display text-[25px] leading-tight font-bold text-primary">
                    {isConfirmed ? 'What the prescription says' : 'What the AI read'}
                  </h2>
                  <p className="mt-1 text-[18px] leading-snug text-muted-foreground">
                    {isConfirmed
                      ? meta.confirmedNote ?? 'Read from the original and confirmed by Maya Chen.'
                      : 'Read from the handwritten original. Check it against the image before you confirm.'}
                  </p>
                </div>
              </div>
              <StatusPill
                tone={isConfirmed ? 'ok' : 'caution'}
                icon={isConfirmed ? CheckCircle2 : CircleAlert}
                size="md"
              >
                {isConfirmed ? 'Confirmed' : 'Unconfirmed'}
              </StatusPill>
            </div>

            {editing ? (
              <>
                <div className="mt-5 divide-y divide-border border-y border-border">
                  {draftFields.map((field) => (
                    <div
                      key={field.key}
                      className="grid gap-1.5 py-3.5 sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center sm:gap-5"
                    >
                      <label htmlFor={`rx-${field.key}`} className={FIELD_LABEL}>
                        {field.label}
                      </label>
                      <input
                        id={`rx-${field.key}`}
                        value={field.value}
                        onChange={(event) => {
                          const value = event.target.value
                          setDraftFields((prev) =>
                            prev.map((item) => (item.key === field.key ? { ...item, value } : item)),
                          )
                        }}
                        className={FIELD_INPUT}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                  <button type="button" onClick={cancelEdit} className="btn-secondary">
                    Cancel
                  </button>
                  <button type="button" onClick={saveEdit} className="btn-primary">
                    <Check className="size-5" strokeWidth={2.8} aria-hidden="true" />
                    Save changes
                  </button>
                </div>
              </>
            ) : (
              <>
                <dl className="mt-5 divide-y divide-border border-y border-border">
                  {fields.map((field) => {
                    const wasEdited = editedKeys.includes(field.key)
                    const needsCheck = field.confidence === 'check' && !wasEdited && !isConfirmed
                    return (
                      <div
                        key={field.key}
                        className="grid gap-1.5 py-3.5 sm:grid-cols-[170px_minmax(0,1fr)] sm:items-start sm:gap-5"
                      >
                        <dt className="pt-0.5 text-[16px] leading-snug font-semibold text-muted-foreground">
                          {field.label}
                        </dt>
                        <dd>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'text-[18px] leading-snug font-semibold text-foreground',
                                needsCheck && 'rounded-lg bg-caution-soft px-2 py-0.5 text-caution',
                              )}
                            >
                              {field.value}
                            </span>
                            {!isConfirmed && needsCheck ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-caution bg-caution-strong px-3 py-1 text-[16px] leading-tight font-bold text-caution">
                                <CircleAlert className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
                                Check
                              </span>
                            ) : null}
                            {!isConfirmed && wasEdited ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-soft px-3 py-1 text-[16px] leading-tight font-bold text-primary">
                                <Pencil className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
                                Edited by you
                              </span>
                            ) : null}
                          </div>
                          {!isConfirmed && needsCheck && field.hint ? (
                            <p className="mt-1.5 text-[18px] leading-snug text-caution">{field.hint}</p>
                          ) : null}
                        </dd>
                      </div>
                    )
                  })}
                </dl>

                {isConfirmed ? (
                  <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-primary bg-background px-4 py-4">
                    <CheckCircle2 className="mt-0.5 size-6 flex-none text-primary" aria-hidden="true" />
                    <p className="text-[18px] leading-relaxed text-foreground">
                      Confirmed against the original. This text is now part of your record and is read-only; the
                      original image is stored alongside it.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                      <button type="button" onClick={beginEdit} className="btn-secondary">
                        <Pencil className="size-5" aria-hidden="true" />
                        Edit
                      </button>
                      <button type="button" onClick={confirmMetformin} className="btn-primary">
                        <CheckCircle2 className="size-5" aria-hidden="true" />
                        Confirm
                      </button>
                    </div>
                    <p className="mt-2.5 text-[18px] leading-snug text-muted-foreground sm:text-right">
                      Confirming marks this text as checked and adds it as confirmed to your record.
                    </p>
                  </>
                )}
              </>
            )}
          </section>

          {isMetformin ? (
            <section aria-labelledby="box-photo-heading" className="mt-5 rounded-[26px] border border-border bg-card p-5 sm:p-6">
              <SectionHeading
                icon={Camera}
                title="Medicine box photo"
                id="box-photo-heading"
                meta="Optional · helps you match the box at home or while travelling"
              />

              {medicineBoxPhoto ? (
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      openDocument({
                        src: medicineBoxPhoto,
                        title: 'Metformin ER 500 mg — medicine box',
                        subtitle: 'Photo added by Maya',
                      })
                    }
                    aria-label="Open medicine box photo full screen"
                    className="group relative block w-full overflow-hidden rounded-[20px] border border-border bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={medicineBoxPhoto}
                      alt="Photo of the Metformin ER 500 mg medicine box"
                      className="h-56 w-full object-contain sm:h-64"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-[16px] leading-tight font-bold text-primary-foreground">
                      <Maximize2 className="size-4 flex-none" aria-hidden="true" />
                      Tap to open
                    </span>
                  </button>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                    <p className="inline-flex items-center gap-1.5 text-[18px] font-semibold text-primary">
                      <CheckCircle2 className="size-5 flex-none" aria-hidden="true" />
                      Photo added by you
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary">
                        <Camera className="size-5" aria-hidden="true" />
                        Change photo
                      </button>
                      <button type="button" onClick={removePhoto} className="btn-secondary">
                        <Trash2 className="size-5" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-border bg-background px-5 py-7 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-safe-soft text-primary">
                    <ImagePlus className="size-6" aria-hidden="true" />
                  </span>
                  <p className="mt-3 font-display text-[21px] leading-tight font-bold text-primary">
                    Add a photo of the medicine box
                  </p>
                  <p className="mx-auto mt-1.5 max-w-sm text-[18px] leading-relaxed text-muted-foreground">
                    The box can look different from the generic name on the label. A photo helps you match it at home.
                  </p>
                  <div className="mt-4 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-primary">
                      <Camera className="size-5" aria-hidden="true" />
                      Choose photo
                    </button>
                    <button type="button" onClick={useSamplePhoto} className="btn-secondary">
                      Use sample photo
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoFile}
                className="hidden"
                aria-label="Upload a photo of the medicine box"
              />
            </section>
          ) : null}
        </>
      )}
    </div>
  )
}
