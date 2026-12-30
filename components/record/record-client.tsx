'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowUp,
  Check,
  CheckCircle2,
  CircleAlert,
  EyeOff,
  History,
  Languages,
  Lock,
  Timer,
  TimerOff,
  TriangleAlert,
} from 'lucide-react'
import { AccessCodeForm } from '@/components/access-code-form'
import { Wordmark } from '@/components/wordmark'
import { CategoryIcon } from '@/components/timeline/category-icon'
import { useHealthPassport, type EffectiveCodeStatus } from '@/components/health-passport-provider'
import { useNow } from '@/hooks/use-now'
import {
  CONDITIONS,
  EMERGENCY_CONTACT,
  HIDDEN_ITEMS,
  IMPLANTS,
  INSURANCE,
  MEDICINES,
  PATIENT,
  type Category,
} from '@/lib/health-data'
import { formatCountdown } from '@/lib/format'
import {
  RECORD_COPY,
  RECORD_LANGUAGES,
  fileLabelKey,
  type FileLabelKey,
  type RecordCopy,
  type RecordLang,
} from '@/lib/record-translations'
import {
  buildTimeline,
  type TimelineEntry,
  type TimelineStatus,
} from '@/lib/timeline'
import { cn } from '@/lib/utils'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function RecordClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { unlocked, getCodeStatus, verifyCode } = useHealthPassport()
  const now = useNow(1000)
  const [error, setError] = useState<string | null>(null)
  const [asked, setAsked] = useState(false)

  const forcedExpired = searchParams.get('state') === 'expired'
  const effectiveNow = now ?? Date.now()
  const status: EffectiveCodeStatus = forcedExpired ? 'expired' : getCodeStatus(effectiveNow)

  if (status === 'active' && unlocked) {
    return <RecordView now={effectiveNow} />
  }

  if (status === 'active') {
    return (
      <LockedView
        error={error}
        onInput={() => setError(null)}
        onSubmit={(code) => {
          const result = verifyCode(code)
          if (result.ok) return
          if (result.reason === 'invalid') {
            setError('That code doesn’t match. Check the six digits and try again.')
            return
          }
          router.replace('/record?state=expired')
        }}
      />
    )
  }

  return <AccessUnavailable reason={status} asked={asked} onAsk={() => setAsked(true)} />
}

const READ_ONLY_CHIP =
  'inline-flex flex-none items-center gap-1.5 rounded-full bg-accent-soft px-3 py-2 text-[16px] leading-tight font-bold whitespace-nowrap text-accent-soft-foreground'

function SharedHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 bg-primary text-primary-foreground">
      <div className="mx-auto flex min-h-16 max-w-4xl items-center justify-between gap-2 px-4 py-2 sm:gap-3 sm:px-6">
        <Wordmark href={undefined} tone="light" subtitle="Shared medical record" compact className="gap-2.5 sm:gap-3" />
        {right ?? (
          <span className={READ_ONLY_CHIP}>
            <Lock className="size-4 flex-none" aria-hidden="true" />
            Read only
          </span>
        )}
      </div>
    </header>
  )
}

function LockedView({
  error,
  onInput,
  onSubmit,
}: {
  error: string | null
  onInput: () => void
  onSubmit: (code: string) => void
}) {
  return (
    <div className="min-h-dvh bg-background">
      <SharedHeader />
      <main className="mx-auto w-full max-w-md px-4 pt-10 pb-14 sm:pt-16">
        <span className="grid size-14 place-items-center rounded-full bg-safe-soft text-primary">
          <Lock className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-5 text-[18px] leading-snug font-bold text-primary">Shared record · locked</p>
        <h1 className="mt-1.5 font-display text-[38px] leading-tight font-bold text-balance text-primary sm:text-[44px]">
          Enter access code
        </h1>
        <p className="mt-3 text-[18px] leading-relaxed text-pretty text-muted-foreground">
          Maya Chen shared her full health record with you. Enter the 6-digit code she gave you. The code works for 48
          hours, and the record is read-only.
        </p>

        <div className="mt-6 rounded-[26px] border border-border bg-card p-5 sm:p-6">
          <AccessCodeForm
            onSubmit={onSubmit}
            error={error}
            onInput={onInput}
            submitLabel="Open record"
            hint="The code is not printed on Maya’s wallet card."
          />
        </div>

        <p className="mt-4 text-[18px] leading-relaxed text-muted-foreground">
          Opening the full record is logged in Maya’s access log with the time and that a 6-digit code was used.
        </p>
      </main>
    </div>
  )
}

function AccessUnavailable({
  reason,
  asked,
  onAsk,
}: {
  reason: Exclude<EffectiveCodeStatus, 'active'>
  asked: boolean
  onAsk: () => void
}) {
  const none = reason === 'none'
  return (
    <div className="min-h-dvh bg-background">
      <SharedHeader />
      <main className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-14 text-center sm:py-20">
        <span className="grid size-16 place-items-center rounded-full bg-safe-soft text-primary">
          <TimerOff className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-5 text-[18px] leading-snug font-bold text-primary">Access code</p>
        <h1 className="mt-1.5 font-display text-[36px] leading-tight font-bold text-balance text-primary sm:text-[42px]">
          {none ? 'No active access code' : 'This code has expired'}
        </h1>
        <p className="mt-3 text-[18px] leading-relaxed text-pretty text-muted-foreground">
          {reason === 'expired'
            ? 'Access codes last 48 hours. For Maya’s privacy, this record is now locked.'
            : reason === 'cancelled'
              ? 'Maya cancelled this code, so it no longer opens her record. Access codes also expire after 48 hours.'
              : 'Maya has not created an access code right now. Ask her for a new one to open this record.'}
        </p>

        {asked ? (
          <div role="status" className="mt-6 w-full rounded-2xl border-2 border-primary bg-safe-soft px-4 py-4 text-left">
            <p className="flex items-center gap-2 text-[18px] font-bold text-primary">
              <CheckCircle2 className="size-5 flex-none" aria-hidden="true" />
              Request sent
            </p>
            <p className="mt-1.5 text-[18px] leading-relaxed text-foreground">
              Maya will need to create a new code from her Emergency tab. Once created, a code works for 48 hours.
            </p>
          </div>
        ) : (
          <button type="button" onClick={onAsk} className="btn-primary mt-6 min-h-14">
            <Timer className="size-5" aria-hidden="true" />
            Ask for a new code
          </button>
        )}

        <p className="mt-6 text-[18px] leading-relaxed text-muted-foreground">
          The full record is always read-only and is never shown on the public emergency page.
        </p>
      </main>
    </div>
  )
}

function Orig({
  children,
  className = '',
  label,
}: {
  children: ReactNode
  className?: string
  label?: string
}) {
  return (
    <p className={cn('mt-1 text-[18px] leading-snug text-muted-foreground', className)}>
      {label ? <span className="font-bold">{label}: </span> : null}
      {children}
    </p>
  )
}

function OriginalBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-3 rounded-xl border border-border bg-background px-4 py-3">
      <p className="text-[16px] leading-snug font-bold text-muted-foreground">{label}</p>
      <div className="mt-1.5 space-y-1 text-[18px] leading-relaxed text-foreground">{children}</div>
    </div>
  )
}

function SheetSection({
  title,
  originalTitle,
  lang,
  L,
  original,
  children,
  className = '',
}: {
  title: string
  originalTitle: string
  lang: RecordLang
  L: RecordCopy
  original?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={className}>
      <h3 className="border-b-2 border-border pb-2 font-display text-[21px] leading-tight font-bold text-primary">
        {title}
      </h3>
      {lang !== 'en' ? <Orig label={L.originalLabel}>{originalTitle}</Orig> : null}
      <div className="mt-3 space-y-2.5 text-[18px] leading-relaxed text-foreground">{children}</div>
      {lang !== 'en' && original ? <OriginalBlock label={L.originalWording}>{original}</OriginalBlock> : null}
    </section>
  )
}

const en = RECORD_COPY.en

interface FileItem {
  src: string
  title: string
  label: string
  labelKey: FileLabelKey | null
  date: string
  category: Category
}

function translatedStatus(status: TimelineStatus | undefined, L: RecordCopy) {
  if (!status) return null
  switch (status.label) {
    case 'Above range':
      return L.aboveRange
    case 'Below range':
      return L.belowRange
    case 'Within range':
      return L.withinRange
    case 'Waiting for you to confirm':
      return L.waitingConfirm
    case 'Confirmed':
      return L.confirmed
    case 'Unconfirmed':
      return L.unconfirmed
    case 'Image only':
      return L.imageOnly
    default:
      return status.label
  }
}

function translatedEntryTitle(entry: TimelineEntry, L: RecordCopy) {
  if (entry.result) {
    const base =
      entry.result.marker === 'HbA1c'
        ? L.hba1cResult
        : entry.result.marker === 'LDL cholesterol'
          ? L.ldlResult
          : `${entry.result.marker} result`
    return `${base} — ${entry.result.displayValue} ${entry.result.unit}`.trim()
  }
  return L.entryTitles[entry.id] ?? entry.title
}

function RecordView({ now }: { now: number }) {
  const { results, metforminConfirmed, openDocument, timeLeftMs } = useHealthPassport()
  const [lang, setLang] = useState<RecordLang>('en')
  const L = RECORD_COPY[lang]
  const entries = useMemo(() => buildTimeline(results, metforminConfirmed), [results, metforminConfirmed])

  const files = useMemo<FileItem[]>(() => {
    const seen = new Set<string>()
    const list: FileItem[] = []
    for (const entry of entries) {
      if (!entry.file || seen.has(entry.file.src)) continue
      seen.add(entry.file.src)
      list.push({
        src: entry.file.src,
        title: entry.file.title,
        label: entry.file.label,
        labelKey: fileLabelKey(entry.file.label),
        date: entry.dateLabel,
        category: entry.category,
      })
    }
    return list
  }, [entries])

  const msLeft = timeLeftMs(now)
  const countdown = formatCountdown(msLeft)
  const enCountdown = formatCountdown(msLeft)

  useEffect(() => {
    document.documentElement.lang = lang
    return () => {
      document.documentElement.lang = 'en'
    }
  }, [lang])

  const originalIdentity = `${PATIENT.name} · Date of birth ${PATIENT.dobShort} · Age ${PATIENT.age} · Blood group ${PATIENT.bloodGroup}`
  const originalAllergies =
    'Severe allergy: Penicillin — anaphylaxis (throat swelling and difficulty breathing). Other allergies: None known.'
  const originalConditions = (
    <>
      <p>
        Type 2 diabetes (since {CONDITIONS[0].since}) — {CONDITIONS[0].detail}
      </p>
      <p>
        Coronary artery disease (since {CONDITIONS[1].since}) — {CONDITIONS[1].detail}
      </p>
      <p>
        Implants: Coronary stent — Drug-eluting stent · left anterior descending (LAD) artery · 3.0 × 18 mm. Placed{' '}
        {IMPLANTS[0].placed} · {IMPLANTS[0].place} · {IMPLANTS[0].doctor}.
      </p>
    </>
  )
  const originalContact = `${EMERGENCY_CONTACT.name} — partner — ${EMERGENCY_CONTACT.phone}`
  const originalInsurance = (
    <>
      <p>{INSURANCE.provider}</p>
      <p>Policy {INSURANCE.policy}</p>
      <p>{INSURANCE.coverage}</p>
      <p>24-hour line {INSURANCE.line}</p>
    </>
  )

  return (
    <div className="min-h-dvh bg-background">
      <SharedHeader
        right={
          <span className={READ_ONLY_CHIP}>
            <Lock className="size-4 flex-none" aria-hidden="true" />
            {L.readOnly}
          </span>
        }
      />

      <main className="mx-auto max-w-4xl px-4 pt-6 pb-14 sm:px-6 sm:pt-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-1 text-[18px] leading-snug font-bold text-primary">{L.sharedRecord}</p>
            <h1 className="font-display text-[34px] leading-tight font-bold break-keep text-balance text-primary sm:text-[44px]">
              {L.title}
            </h1>
            {lang !== 'en' ? <Orig label={L.originalLabel}>{en.title}</Orig> : null}
          </div>

          <div className="flex flex-none items-center gap-2">
            <Languages className="size-6 flex-none text-primary" aria-hidden="true" />
            <label htmlFor="record-language" className="sr-only">
              {L.languageLabel}
            </label>
            <select
              id="record-language"
              value={lang}
              onChange={(event) => setLang(event.target.value as RecordLang)}
              className="h-12 rounded-xl border-2 border-input bg-background px-3 text-[18px] font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {RECORD_LANGUAGES.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.native}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 rounded-[22px] bg-primary px-4 py-4 text-primary-foreground sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
            <div className="flex items-center gap-3">
              <span
                className="grid size-11 flex-none place-items-center rounded-full bg-primary-foreground/10"
                aria-hidden="true"
              >
                <Timer className="size-6" />
              </span>
              <div>
                <p className="text-[18px] leading-snug font-bold text-primary-foreground">{L.codeValidFor}</p>
                <p className="font-display text-[26px] leading-tight font-bold tabular-nums">
                  {countdown.hours} h {pad(countdown.minutes)} m
                </p>
              </div>
            </div>
            <p className="flex items-start gap-2 text-[18px] leading-snug font-semibold text-primary-foreground">
              <Lock className="mt-0.5 size-5 flex-none" aria-hidden="true" />
              {L.readOnlyNote}
            </p>
          </div>
          {lang !== 'en' ? (
            <p className="mt-2.5 border-t border-primary-foreground/30 pt-2 text-[18px] leading-snug text-primary-foreground">
              {L.originalLabel}: Code valid for {enCountdown.hours} h {pad(enCountdown.minutes)} m · Read-only: you
              cannot change this record.
            </p>
          ) : null}
        </div>

        {HIDDEN_ITEMS.length > 0 ? (
          <div
            role="status"
            className="mt-4 flex items-start gap-3 rounded-2xl border-2 border-caution bg-caution-soft px-4 py-4"
          >
            <EyeOff className="mt-0.5 size-6 flex-none text-caution" aria-hidden="true" />
            <p className="text-[18px] leading-snug font-bold text-caution">{L.hiddenTitle(HIDDEN_ITEMS.length)}</p>
          </div>
        ) : null}

        {/* One-page summary sheet */}
        <section
          aria-labelledby="record-summary-title"
          className="mt-5 rounded-[26px] border border-border bg-card p-5 shadow-[0_14px_38px_rgba(47,37,58,0.08)] sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-primary pb-4">
            <div className="flex items-center gap-2.5">
              <span
                className="grid size-9 flex-none place-items-center rounded-[10px] bg-primary font-display text-[16px] font-bold text-primary-foreground"
                aria-hidden="true"
              >
                HP
              </span>
              <span className="font-display text-[18px] leading-tight font-bold text-primary">Health Passport</span>
            </div>
            <span className="text-[16px] leading-snug font-semibold text-muted-foreground">
              Shared copy · {L.readOnly}
            </span>
          </div>

          <div className="mt-5">
            <p className="text-[18px] leading-snug font-bold text-primary">{L.summaryEyebrow}</p>
            <h2
              id="record-summary-title"
              className="mt-1 font-display text-[32px] leading-tight font-bold text-primary sm:text-[38px]"
            >
              {L.summaryTitle}
            </h2>
            {lang !== 'en' ? <Orig label={L.originalLabel}>{en.summaryTitle}</Orig> : null}

            <div className="mt-4 grid gap-x-8 gap-y-3 border-y border-border py-4 sm:grid-cols-3">
              <div>
                <p className="text-[16px] leading-snug font-semibold text-muted-foreground">{L.dob}</p>
                <p className="mt-1 text-[18px] leading-snug font-bold text-foreground">{PATIENT.dob}</p>
              </div>
              <div>
                <p className="text-[16px] leading-snug font-semibold text-muted-foreground">{L.age}</p>
                <p className="mt-1 text-[18px] leading-snug font-bold text-foreground">{PATIENT.age}</p>
              </div>
              <div>
                <p className="text-[16px] leading-snug font-semibold text-muted-foreground">{L.bloodGroup}</p>
                <p className="mt-1 text-[18px] leading-snug font-bold text-foreground">{PATIENT.bloodGroup}</p>
              </div>
            </div>
            {lang !== 'en' ? (
              <p className="mt-2 text-[18px] leading-snug text-muted-foreground">
                {L.originalLabel}: {originalIdentity}
              </p>
            ) : null}
          </div>

          <div className="mt-6 grid gap-x-8 gap-y-7 md:grid-cols-2">
            <SheetSection
              title={L.allergies}
              originalTitle={en.allergies}
              lang={lang}
              L={L}
              original={<p>{originalAllergies}</p>}
            >
              <p className="flex items-start gap-2.5 rounded-xl border-2 border-destructive bg-background p-3 text-[18px] leading-snug font-bold text-foreground">
                <TriangleAlert className="mt-0.5 size-5 flex-none text-destructive" aria-hidden="true" />
                <span>
                  <span className="text-destructive">{L.severeAllergy}:</span> <strong>Penicillin</strong> —{' '}
                  {L.anaphylaxis}
                </span>
              </p>
              <p>
                <span className="font-bold text-foreground">{L.otherAllergies}:</span> {L.noneKnown}
              </p>
            </SheetSection>

            <SheetSection
              title={`${L.conditions} & ${L.implants}`}
              originalTitle={`${en.conditions} & ${en.implants}`}
              lang={lang}
              L={L}
              original={originalConditions}
            >
              <ul className="space-y-2.5">
                {CONDITIONS.map((condition) => (
                  <li key={condition.id}>
                    <p className="font-semibold text-foreground">
                      {condition.id === 'type-2-diabetes' ? L.type2 : L.cad}{' '}
                      <span className="font-normal text-muted-foreground">
                        · {L.since} {condition.since}
                      </span>
                    </p>
                    <p>{condition.id === 'type-2-diabetes' ? L.managedByDiabetes : L.managedByCad}</p>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border pt-2.5">
                <p className="font-semibold text-foreground">{L.implantName}</p>
                <p>{L.implantDesc}</p>
                <p className="text-muted-foreground">
                  {L.placed} {IMPLANTS[0].placed} · {IMPLANTS[0].place}
                </p>
              </div>
            </SheetSection>

            <SheetSection
              className="md:col-span-2"
              title={L.medicines}
              originalTitle={en.medicines}
              lang={lang}
              L={L}
              original={
                <ul className="space-y-1">
                  {MEDICINES.map((medicine) => (
                    <li key={medicine.id}>
                      {medicine.generic} {medicine.dose} — {medicine.brand} ({medicine.country}) —{' '}
                      {en.medDirections[medicine.id]} — {en.medReasons[medicine.id]}.
                    </li>
                  ))}
                </ul>
              }
            >
              <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
                {MEDICINES.map((medicine) => (
                  <li key={medicine.id} className="border-b border-border pb-4 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <p className="font-display text-[20px] leading-tight font-bold text-primary">
                        {medicine.generic}{' '}
                        <span className="text-foreground tabular-nums">{medicine.dose}</span>
                      </p>
                    </div>
                    <p className="mt-0.5 text-[16px] leading-snug text-muted-foreground">
                      {medicine.brand} · {medicine.country}
                    </p>
                    <p className="mt-2 text-[18px] leading-snug">
                      <span className="font-semibold text-foreground">{L.directions}:</span>{' '}
                      {L.medDirections[medicine.id]}
                    </p>
                    <p className="mt-1 text-[18px] leading-snug">
                      <span className="font-semibold text-foreground">{L.reason}:</span> {L.medReasons[medicine.id]}
                    </p>
                  </li>
                ))}
              </ul>
            </SheetSection>

            <SheetSection
              title={L.contact}
              originalTitle={en.contact}
              lang={lang}
              L={L}
              original={<p>{originalContact}</p>}
            >
              <p className="font-display text-[22px] leading-tight font-bold text-primary">
                {EMERGENCY_CONTACT.name}{' '}
                <span className="font-display text-[18px] font-semibold text-muted-foreground">
                  · {L.partner}
                </span>
              </p>
              <p className="font-display text-[21px] leading-tight font-bold text-foreground tabular-nums">
                {EMERGENCY_CONTACT.phone}
              </p>
            </SheetSection>

            <SheetSection
              title={L.insurance}
              originalTitle={en.insurance}
              lang={lang}
              L={L}
              original={originalInsurance}
            >
              <p className="font-bold text-foreground">{INSURANCE.provider}</p>
              <p>
                {L.policy}: <span className="font-semibold text-foreground tabular-nums">{INSURANCE.policy}</span>
              </p>
              <p>{L.coverage}</p>
              <p>
                <span className="font-semibold text-foreground">{L.line24}:</span>{' '}
                <span className="font-bold text-foreground tabular-nums">{INSURANCE.line}</span>
              </p>
            </SheetSection>
          </div>
        </section>

        {/* Timeline */}
        <section
          aria-labelledby="record-timeline-title"
          className="mt-5 rounded-[26px] border border-border bg-card p-5 sm:p-7"
        >
          <div className="flex items-start gap-3">
            <span
              className="grid size-11 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary"
              aria-hidden="true"
            >
              <History className="size-6" strokeWidth={2.1} />
            </span>
            <div>
              <h2 id="record-timeline-title" className="font-display text-[26px] leading-tight font-bold text-primary">
                {L.timelineTitle}
              </h2>
              {lang !== 'en' ? <Orig label={L.originalLabel}>{en.timelineTitle}</Orig> : null}
              <p className="mt-1 text-[18px] leading-snug text-muted-foreground">{L.timelineSubtitle}</p>
            </div>
          </div>

          <ol className="mt-4 divide-y divide-border border-t border-border">
            {entries.map((entry) => {
              const statusLabel = translatedStatus(entry.status, L)
              const title = translatedEntryTitle(entry, L)
              const showOriginal = lang !== 'en' && title !== entry.title
              return (
                <li
                  key={entry.id}
                  className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 py-4 sm:grid-cols-[130px_minmax(0,1fr)] sm:gap-5"
                >
                  <p className="pt-0.5 text-[16px] leading-snug font-semibold text-muted-foreground">
                    {entry.dateLabel}
                  </p>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[16px] leading-tight font-bold text-primary">
                        <CategoryIcon category={entry.category} className="size-5" />
                        {L.categories[entry.category]}
                      </span>
                      {statusLabel ? (
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[16px] leading-tight font-bold',
                            entry.status?.tone === 'danger' &&
                              'border-2 border-destructive bg-background text-destructive',
                            entry.status?.tone === 'caution' && 'border-caution bg-caution-strong text-caution',
                            entry.status?.tone === 'ok' && 'border-primary bg-safe-soft text-primary',
                            entry.status?.tone === 'neutral' && 'border-border bg-background text-foreground',
                          )}
                        >
                          {entry.status?.tone === 'danger' ? (
                            <ArrowUp className="size-4 flex-none" strokeWidth={2.6} aria-hidden="true" />
                          ) : null}
                          {entry.status?.tone === 'caution' ? (
                            <CircleAlert className="size-4 flex-none" strokeWidth={2.4} aria-hidden="true" />
                          ) : null}
                          {entry.status?.tone === 'ok' ? (
                            <Check className="size-4 flex-none" strokeWidth={3} aria-hidden="true" />
                          ) : null}
                          {statusLabel}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[18px] leading-snug font-semibold text-foreground">{title}</p>
                    {showOriginal ? (
                      <Orig className="mt-0.5" label={L.originalLabel}>
                        {entry.title}
                        {entry.status ? ` · ${entry.status.label}` : ''}
                      </Orig>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {/* Files */}
        <section
          aria-labelledby="record-files-title"
          className="mt-5 rounded-[26px] border border-border bg-card p-5 sm:p-7"
        >
          <div>
            <h2 id="record-files-title" className="font-display text-[26px] leading-tight font-bold text-primary">
              {L.filesTitle}
            </h2>
            {lang !== 'en' ? <Orig label={L.originalLabel}>{en.filesTitle}</Orig> : null}
            <p className="mt-1 text-[18px] leading-snug text-muted-foreground">{L.filesSubtitle}</p>
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {files.map((file) => {
              const label = file.labelKey ? L.fileLabels[file.labelKey] : file.label
              return (
                <li key={file.src} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => openDocument({ src: file.src, title: file.title, subtitle: file.date })}
                    aria-label={`Open file: ${file.title}`}
                    className="group block min-h-12 w-full rounded-[16px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span className="block aspect-[3/4] overflow-hidden rounded-[16px] border border-border bg-border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={file.src}
                        alt=""
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className="mt-2 block text-[18px] leading-snug font-bold text-foreground">{label}</span>
                    {lang !== 'en' && file.labelKey ? (
                      <span className="mt-0.5 block text-[16px] leading-snug text-muted-foreground">
                        {L.originalLabel}: {file.label}
                      </span>
                    ) : null}
                    <span className="mt-0.5 block text-[16px] leading-snug text-muted-foreground">{file.date}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <footer className="mt-5 rounded-[22px] border border-border bg-card px-5 py-4">
          <p className="text-[18px] leading-relaxed text-muted-foreground">{L.footerNote}</p>
          {lang !== 'en' ? (
            <Orig label={L.originalLabel} className="mt-1.5">
              {en.footerNote}
            </Orig>
          ) : null}
        </footer>
      </main>
    </div>
  )
}
