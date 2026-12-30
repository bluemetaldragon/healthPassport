'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Activity,
  Droplets,
  HeartPulse,
  Lock,
  Phone,
  Pill,
  ScanLine,
  ShieldAlert,
  TriangleAlert,
} from 'lucide-react'
import { AccessCodeForm } from '@/components/access-code-form'
import { Modal } from '@/components/modal'
import { Wordmark } from '@/components/wordmark'
import { useHealthPassport } from '@/components/health-passport-provider'
import {
  ALLERGIES,
  CONDITIONS,
  EMERGENCY_CONTACT,
  IMPLANTS,
  MEDICINES,
  PATIENT,
  PUBLIC_FIELD_KEYS,
} from '@/lib/health-data'

function ReplacedCard() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto flex h-16 max-w-2xl items-center px-4 sm:px-6">
          <Wordmark href={undefined} tone="light" />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full border border-border bg-card text-primary">
          <ShieldAlert className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-5 text-[18px] leading-snug font-bold text-primary">Health Passport</p>
        <h1 className="mt-2 font-display text-[34px] leading-tight font-bold text-balance text-primary">
          This card has been replaced
        </h1>
        <p className="mt-3 text-[19px] leading-relaxed text-pretty text-muted-foreground">
          This QR code is from an older emergency card, so it no longer opens the record. Ask Maya for her current card.
        </p>
        <p className="mt-5 text-[18px] leading-relaxed text-muted-foreground">
          For privacy, no medical details are shown from a replaced card.
        </p>
      </main>
    </div>
  )
}

export function EmergencyClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { publicFields, cardVersion, verifyCode, logAccess } = useHealthPassport()
  const [codeOpen, setCodeOpen] = useState(false)
  const [codeError, setCodeError] = useState<string | null>(null)
  const loggedRef = useRef(false)

  const cardParam = searchParams.get('card')
  const isReplaced = cardParam !== null && cardParam !== String(cardVersion)
  const isCurrentCard = cardParam !== null && cardParam === String(cardVersion)
  const anyPublic = PUBLIC_FIELD_KEYS.some((key) => publicFields[key])
  const penicillin = ALLERGIES[0]
  const criticalMeds = MEDICINES.filter((medicine) => medicine.critical)
  const clopidogrel = criticalMeds.find((medicine) => medicine.id === 'clopidogrel')
  const otherCriticalMeds = criticalMeds.filter((medicine) => medicine.id !== 'clopidogrel')

  useEffect(() => {
    if (!isCurrentCard || loggedRef.current) return
    loggedRef.current = true
    logAccess({
      who: 'Someone with Maya’s card',
      role: 'QR scan',
      action: 'Opened your emergency page',
      where: 'Card QR code',
      kind: 'emergency',
    })
  }, [isCurrentCard, logAccess])

  if (isReplaced) return <ReplacedCard />

  const handleVerify = (code: string) => {
    const result = verifyCode(code)
    if (result.ok) {
      setCodeOpen(false)
      router.push('/record')
      return
    }
    if (result.reason === 'invalid') {
      setCodeError('That code doesn’t match. Check the six digits and try again.')
      return
    }
    if (result.reason === 'none') {
      setCodeError('No active code right now. Ask Maya for a new one.')
      return
    }
    setCodeOpen(false)
    router.push('/record?state=expired')
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto flex min-h-16 max-w-2xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <Wordmark href={undefined} tone="light" subtitle="Public emergency summary" />
          <span className="inline-flex flex-none items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-[16px] leading-tight font-bold whitespace-nowrap text-accent-soft-foreground">
            <ScanLine className="size-5 flex-none" aria-hidden="true" />
            <span className="sm:hidden">No sign-in</span>
            <span className="hidden sm:inline">No sign-in needed</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-3 pb-10 sm:px-6 sm:pt-6">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div>
            <p className="text-[18px] leading-tight font-bold text-primary">Emergency summary</p>
            <h1 className="font-display text-[30px] leading-tight font-bold text-primary sm:text-[42px]">
              {PATIENT.name}
            </h1>
            <p className="text-[18px] leading-tight font-medium text-muted-foreground">
              Age {PATIENT.age} · Born {PATIENT.dobShort}
            </p>
          </div>
          <p className="hidden pb-1 text-[16px] leading-snug font-semibold text-muted-foreground sm:block">
            Shared by Maya · public page
          </p>
        </div>

        <div className="mt-2.5 space-y-2.5 sm:mt-5 sm:space-y-4">
          {publicFields.allergies ? (
            <section
              aria-labelledby="emergency-allergy"
              className="rounded-[22px] border-2 border-destructive bg-background p-3 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-11 flex-none place-items-center rounded-full border-2 border-destructive text-destructive">
                  <TriangleAlert className="size-6" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 id="emergency-allergy" className="text-[18px] leading-tight font-bold text-destructive">
                    Severe allergy
                  </h2>
                  <p className="font-display text-[34px] leading-tight font-bold text-primary sm:text-[44px]">
                    {penicillin.allergen}
                  </p>
                  <p className="text-[18px] leading-snug font-bold text-foreground sm:text-[21px]">
                    {penicillin.reaction}
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {publicFields.medicines ? (
            <section
              aria-labelledby="emergency-medicines"
              className="rounded-[22px] border border-border bg-card p-3 sm:p-6"
            >
              <h2
                id="emergency-medicines"
                className="flex items-center gap-3 font-display text-[22px] leading-tight font-bold text-primary"
              >
                <span className="grid size-10 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary" aria-hidden="true">
                  <Pill className="size-5" />
                </span>
                Critical medicines
              </h2>

              {clopidogrel ? (
                <div className="mt-2">
                  <p className="font-display text-[22px] leading-tight font-bold text-primary">
                    {clopidogrel.generic}{' '}
                    <span className="text-foreground tabular-nums">{clopidogrel.dose}</span>
                  </p>
                  <p className="mt-0.5 inline-flex rounded-full bg-safe-soft px-3 py-1 text-[16px] leading-tight font-bold text-primary">
                    Blood thinner (antiplatelet)
                  </p>
                  <p className="mt-0.5 text-[18px] leading-snug text-foreground">{clopidogrel.directions}</p>
                </div>
              ) : null}

              {otherCriticalMeds.length > 0 ? (
                <div className="mt-2 border-t border-border pt-2">
                  <h3 className="text-[18px] leading-tight font-bold text-primary">Other medicines</h3>
                  <ul className="mt-1 divide-y divide-border">
                    {otherCriticalMeds.map((medicine) => (
                      <li key={medicine.id} className="py-1.5 first:pt-0 last:pb-0">
                        <p className="font-display text-[19px] leading-tight font-bold text-primary">
                          {medicine.generic}{' '}
                          <span className="text-foreground tabular-nums">{medicine.dose}</span>
                        </p>
                        <p className="text-[18px] leading-snug text-foreground">{medicine.directions}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}

          {publicFields.implants ? (
            <section
              aria-labelledby="emergency-implants"
              className="rounded-[22px] border border-border bg-card p-5 sm:p-6"
            >
              <h2
                id="emergency-implants"
                className="flex items-center gap-3 font-display text-[22px] leading-tight font-bold text-primary"
              >
                <span className="grid size-10 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary" aria-hidden="true">
                  <HeartPulse className="size-5" />
                </span>
                Implants
              </h2>
              {IMPLANTS.map((implant) => (
                <div key={implant.id} className="mt-3">
                  <p className="font-display text-[21px] leading-tight font-bold text-primary">{implant.name}</p>
                  <p className="mt-1 text-[18px] leading-relaxed text-foreground">{implant.detail}</p>
                  <p className="mt-1 text-[16px] leading-snug font-semibold text-muted-foreground">
                    Placed {implant.placed} · {implant.place}
                  </p>
                </div>
              ))}
            </section>
          ) : null}

          {publicFields.conditions ? (
            <section
              aria-labelledby="emergency-conditions"
              className="rounded-[22px] border border-border bg-card p-5 sm:p-6"
            >
              <h2
                id="emergency-conditions"
                className="flex items-center gap-3 font-display text-[22px] leading-tight font-bold text-primary"
              >
                <span className="grid size-10 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary" aria-hidden="true">
                  <Activity className="size-5" />
                </span>
                Key conditions
              </h2>
              <ul className="mt-3 divide-y divide-border border-t border-border">
                {CONDITIONS.map((condition) => (
                  <li key={condition.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3 last:pb-0">
                    <span className="text-[19px] leading-snug font-bold text-foreground">{condition.name}</span>
                    <span className="text-[16px] font-semibold text-muted-foreground">Since {condition.since}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {publicFields.contact ? (
            <section
              aria-labelledby="emergency-contact"
              className="rounded-[22px] border border-border bg-card p-5 sm:p-6"
            >
              <h2
                id="emergency-contact"
                className="flex items-center gap-3 font-display text-[22px] leading-tight font-bold text-primary"
              >
                <span className="grid size-10 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary" aria-hidden="true">
                  <Phone className="size-5" />
                </span>
                Emergency contact
              </h2>
              <p className="mt-3 text-[24px] leading-tight font-bold text-primary">
                {EMERGENCY_CONTACT.name}{' '}
                <span className="text-[18px] font-semibold text-muted-foreground">· {EMERGENCY_CONTACT.relationship}</span>
              </p>
              <a
                href={EMERGENCY_CONTACT.phoneHref}
                className="link-accent mt-1 inline-flex min-h-12 items-center text-[24px] leading-tight tabular-nums"
              >
                {EMERGENCY_CONTACT.phone}
              </a>
              <a href={EMERGENCY_CONTACT.phoneHref} className="btn-primary mt-4 w-full min-h-16">
                <Phone className="size-6" aria-hidden="true" />
                Call {EMERGENCY_CONTACT.name}
              </a>
            </section>
          ) : null}

          {publicFields.bloodGroup ? (
            <section
              aria-labelledby="emergency-blood"
              className="rounded-[22px] bg-primary p-5 text-primary-foreground sm:p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 id="emergency-blood" className="text-[18px] leading-snug font-bold text-primary-foreground">
                    Blood group
                  </h2>
                  <p className="mt-1 font-display text-[40px] leading-none font-bold sm:text-[46px]">
                    {PATIENT.bloodGroup}
                  </p>
                </div>
                <span
                  className="grid size-14 flex-none place-items-center rounded-full border-2 border-primary-foreground"
                  aria-hidden="true"
                >
                  <Droplets className="size-7" />
                </span>
              </div>
            </section>
          ) : null}

          {!anyPublic ? (
            <section className="rounded-[22px] border-2 border-dashed border-border bg-card px-5 py-8 text-center">
              <p className="font-display text-[22px] leading-tight font-bold text-primary">
                No emergency details are public
              </p>
              <p className="mx-auto mt-2 max-w-sm text-[18px] leading-relaxed text-muted-foreground">
                Maya has chosen not to show any medical details on this page. The full record still needs an access
                code.
              </p>
            </section>
          ) : null}
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => {
              setCodeError(null)
              setCodeOpen(true)
            }}
            className="btn-primary w-full min-h-16"
          >
            <Lock className="size-5" aria-hidden="true" />
            View full record
          </button>
          <p className="mt-2.5 text-center text-[18px] leading-snug text-muted-foreground">
            A 6-digit access code is needed. It is not printed on the card.
          </p>
        </div>

        <footer className="mt-8 border-t border-border pt-4 text-[18px] leading-relaxed text-muted-foreground">
          <p>
            <strong className="font-bold text-foreground">Public emergency page.</strong> It never shows the full
            record or any documents. If something here is wrong, contact Maya directly.
          </p>
        </footer>
      </main>

      <Modal
        open={codeOpen}
        onClose={() => setCodeOpen(false)}
        title="View full record"
        description="Ask Maya for the 6-digit access code. It works for 48 hours, is read-only, and is not printed on the card."
      >
        <AccessCodeForm
          onSubmit={handleVerify}
          error={codeError}
          onInput={() => setCodeError(null)}
          submitLabel="Open full record"
          hint="If the code has expired, ask Maya to create a new one on her Emergency tab."
        />
      </Modal>
    </div>
  )
}
