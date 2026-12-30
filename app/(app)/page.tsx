import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleDollarSign,
  HeartPulse,
  Phone,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Syringe,
  TriangleAlert,
} from 'lucide-react'
import { KnowledgeState } from '@/components/knowledge-state'
import { SectionHeading } from '@/components/section-heading'
import {
  ALLERGIES,
  CONDITIONS,
  EMERGENCY_CONTACT,
  IMPLANTS,
  INSURANCE,
  MEDICINES,
  PATIENT,
  VACCINES,
  VACCINES_NOT_FILLED_IN,
} from '@/lib/health-data'

export const metadata: Metadata = {
  title: 'Summary',
  description: 'Maya Chen’s current medicines, allergies, conditions, implants, vaccines, emergency contact and insurance.',
}

function SectionCard({
  id,
  children,
  className = '',
}: {
  id?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 rounded-[24px] border border-border bg-card p-5 sm:p-6 ${className}`}
    >
      {children}
    </section>
  )
}

export default function SummaryPage() {
  const penicillin = ALLERGIES[0]

  return (
    <>
      <section className="rise-in overflow-hidden rounded-[28px] bg-primary p-6 text-primary-foreground sm:p-8 lg:p-10">
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-stretch lg:gap-10">
          <div>
            <p className="text-[18px] leading-snug font-bold text-primary-foreground">
              Summary · Travel medical record
            </p>
            <h1 className="mt-2 font-display text-[44px] leading-[1.05] font-bold text-balance text-primary-foreground sm:text-[60px]">
              {PATIENT.name}
            </h1>
            <p className="mt-3 text-[19px] leading-relaxed text-primary-foreground">
              Age {PATIENT.age} · Born {PATIENT.dobShort} · {PATIENT.location}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-2 text-[18px] leading-tight font-bold text-accent-soft-foreground">
                Blood group <strong className="font-display text-[19px] font-bold">{PATIENT.bloodGroupShort}</strong>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-primary-foreground px-4 py-2 text-[18px] leading-tight font-semibold">
                Updated {PATIENT.recordUpdated}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 border-t border-primary-foreground/30 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <div>
              <p className="text-[18px] leading-snug font-bold text-primary-foreground">At a glance</p>
              <ul className="mt-3 space-y-3 text-[18px] leading-snug font-medium">
                <li className="flex items-start gap-3">
                  <Pill className="mt-0.5 size-6 flex-none text-primary-foreground" aria-hidden="true" />
                  <span>
                    <strong className="font-bold">{MEDICINES.length} current medicines</strong> — metformin, atorvastatin,
                    clopidogrel
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <TriangleAlert className="mt-0.5 size-6 flex-none text-primary-foreground" aria-hidden="true" />
                  <span>
                    <strong className="font-bold">1 severe allergy</strong> — penicillin, anaphylaxis
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <HeartPulse className="mt-0.5 size-6 flex-none text-primary-foreground" aria-hidden="true" />
                  <span>
                    <strong className="font-bold">1 implant</strong> — coronary stent, placed Nov 2023
                  </span>
                </li>
              </ul>
            </div>
            <Link href="/emergency" className="btn-primary min-h-14 self-start">
              Open emergency page
              <ArrowUpRight className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:items-start">
        <SectionCard id="medicines" className="lg:col-span-2">
          <SectionHeading
            icon={Pill}
            title="Current medicines"
            meta="Generic name · Brand and country · Dose · Reason"
            action={
              <span className="hidden items-center rounded-full border border-border bg-background px-4 py-1.5 text-[16px] font-bold text-foreground sm:inline-flex">
                {MEDICINES.length} current
              </span>
            }
          />
          <ul className="divide-y divide-border">
            {MEDICINES.map((medicine) => (
              <li key={medicine.id} className="py-5 first:pt-1 last:pb-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-display text-[24px] leading-tight font-bold text-primary sm:text-[26px]">
                      {medicine.generic}
                    </h3>
                    <p className="mt-1 text-[18px] leading-snug text-muted-foreground">
                      {medicine.brand} · {medicine.country}
                    </p>
                  </div>
                  <span className="flex-none rounded-xl bg-safe-soft px-3 py-1.5 font-display text-[20px] leading-none font-bold text-primary tabular-nums">
                    {medicine.dose}
                  </span>
                </div>
                <p className="mt-3 text-[18px] leading-snug font-semibold text-foreground">{medicine.directions}</p>
                <p className="mt-1.5 text-[18px] leading-snug text-foreground">
                  <span className="font-bold text-muted-foreground">For:</span> {medicine.reason}
                </p>
                <p className="mt-2 text-[16px] leading-snug text-muted-foreground">
                  Current since {medicine.started} · Prescribed by {medicine.prescriber}
                </p>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard id="allergies">
          <SectionHeading icon={ShieldAlert} title="Allergies" meta="What happens and how serious it was" />
          <div className="rounded-2xl border-2 border-destructive bg-background p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-11 flex-none place-items-center rounded-full border-2 border-destructive text-destructive">
                <TriangleAlert className="size-6" strokeWidth={2.3} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <p className="text-[18px] leading-tight font-bold text-destructive">Severe allergy</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive px-3 py-1 text-[16px] leading-none font-bold text-destructive">
                    <TriangleAlert className="size-4" aria-hidden="true" />
                    Severity: Severe
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-[32px] leading-tight font-bold text-primary">
                  {penicillin.allergen}
                </h3>
                <p className="mt-2 text-[19px] leading-snug font-semibold text-foreground">{penicillin.reaction}</p>
                <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">
                  First noted {penicillin.onset} · {penicillin.note}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <p className="mb-2 text-[18px] font-semibold text-muted-foreground">Food, latex and other medicines</p>
            <KnowledgeState
              variant="none"
              description="Asked at the annual review and recorded as none."
              className="w-full"
            />
          </div>
        </SectionCard>

        <SectionCard>
          <SectionHeading
            icon={HeartPulse}
            title="Conditions & implants"
            meta="Ongoing diagnoses and anything inside the body"
          />

          <h3 className="text-[18px] font-bold text-primary">Conditions</h3>
          <ul className="mt-2 space-y-4">
            {CONDITIONS.map((condition) => (
              <li key={condition.id} className="border-b border-border pb-4 last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h4 className="font-display text-[20px] leading-tight font-bold text-primary">{condition.name}</h4>
                  <span className="text-[16px] font-semibold text-muted-foreground">Since {condition.since}</span>
                </div>
                <p className="mt-1.5 text-[18px] leading-relaxed text-foreground">{condition.detail}</p>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <p className="mb-2 text-[18px] font-semibold text-muted-foreground">Family history</p>
            <KnowledgeState
              variant="unfilled"
              description="No family history has been added to the record yet."
            />
          </div>

          <div id="implants" className="mt-6 scroll-mt-24 border-t border-border pt-5">
            <h3 className="text-[18px] font-bold text-primary">Implants</h3>
            {IMPLANTS.map((implant) => (
              <div key={implant.id} className="mt-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h4 className="font-display text-[20px] leading-tight font-bold text-primary">{implant.name}</h4>
                  <span className="text-[16px] font-semibold text-muted-foreground">Placed {implant.placed}</span>
                </div>
                <p className="mt-1.5 text-[18px] leading-relaxed text-foreground">{implant.detail}</p>
                <p className="mt-1.5 text-[16px] leading-snug text-muted-foreground">
                  {implant.place} · {implant.doctor}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard id="vaccines">
          <SectionHeading icon={Syringe} title="Vaccines" meta="Recorded vaccinations and gaps in the record" />
          <ul className="divide-y divide-border">
            {VACCINES.map((vaccine) => (
              <li key={vaccine.id} className="flex items-start justify-between gap-3 py-3.5 first:pt-1">
                <div>
                  <h3 className="text-[18px] leading-snug font-bold text-foreground">{vaccine.name}</h3>
                  <p className="mt-1 text-[16px] leading-snug text-muted-foreground">
                    {vaccine.dateLabel} · {vaccine.place}
                  </p>
                </div>
                <span className="mt-0.5 inline-flex flex-none items-center gap-1.5 rounded-full bg-safe-soft px-3 py-1 text-[16px] leading-none font-bold text-primary">
                  <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                  Recorded
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-border pt-4">
            <KnowledgeState
              variant="unfilled"
              label={`${VACCINES_NOT_FILLED_IN.join(', ')} — Not filled in`}
              description="No vaccination record has been added for this. It is not the same as ‘none known’."
            />
          </div>
        </SectionCard>

        <div className="grid gap-5 md:grid-cols-2 lg:col-span-2">
          <SectionCard id="emergency-contact">
            <SectionHeading icon={Phone} title="Emergency contact" meta="Who to call first" />
            <div className="flex items-start gap-4">
              <span className="grid size-12 flex-none place-items-center rounded-full bg-safe-soft font-display text-[18px] font-bold text-primary">
                {EMERGENCY_CONTACT.initials}
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-[23px] leading-tight font-bold text-primary">
                  {EMERGENCY_CONTACT.name}
                </h3>
                <p className="mt-0.5 text-[18px] text-muted-foreground">{EMERGENCY_CONTACT.relationship}</p>
                <a
                  href={EMERGENCY_CONTACT.phoneHref}
                  className="link-accent mt-2 inline-flex min-h-12 items-center gap-2 text-[22px] font-bold tabular-nums"
                >
                  <Phone className="size-5" aria-hidden="true" />
                  {EMERGENCY_CONTACT.phone}
                </a>
              </div>
            </div>
          </SectionCard>

          <SectionCard id="insurance">
            <SectionHeading icon={ShieldCheck} title="Insurance" meta="Travel medical cover" />
            <div className="flex items-start gap-4">
              <span className="grid size-12 flex-none place-items-center rounded-[14px] bg-safe-soft text-primary">
                <CircleDollarSign className="size-6" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-[22px] leading-tight font-bold text-primary">{INSURANCE.provider}</h3>
                <p className="mt-1 text-[18px] leading-snug text-muted-foreground">
                  Policy {INSURANCE.policy} · {INSURANCE.coverage}
                </p>
                <div className="mt-3 rounded-2xl border border-border bg-background px-4 py-3">
                  <p className="text-[16px] font-bold text-muted-foreground">24-hour line</p>
                  <a
                    href={INSURANCE.lineHref}
                    className="link-accent mt-1 inline-flex min-h-12 items-center gap-2 text-[22px] leading-tight font-bold tabular-nums"
                  >
                    <Phone className="size-5" aria-hidden="true" />
                    {INSURANCE.line}
                  </a>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <Link
        href="/card"
        className="group mt-6 flex items-center justify-between gap-4 rounded-[24px] border border-border bg-card px-5 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-6"
      >
        <div>
          <p className="font-display text-[19px] leading-tight font-bold text-primary">
            You choose what your emergency card shows
          </p>
          <p className="mt-1 text-[18px] leading-snug text-foreground">
            Review what is public, create an access code or replace a lost card.
          </p>
        </div>
        <span className="grid size-12 flex-none place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
          <ArrowRight className="size-6" aria-hidden="true" />
        </span>
      </Link>
    </>
  )
}
