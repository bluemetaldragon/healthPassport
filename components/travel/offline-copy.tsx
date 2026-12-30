import { Check, CheckCircle2, CloudOff, Pill, TriangleAlert, WifiOff } from 'lucide-react'
import { PageIntro } from '@/components/page-intro'
import { SectionHeading } from '@/components/section-heading'
import { BackToCard } from '@/components/travel/back-to-card'
import { OfflineBanner } from '@/components/travel/offline-banner'
import { OFFLINE_COPY } from '@/lib/travel-tools'

export function OfflineCopy() {
  return (
    <div className="mx-auto max-w-3xl">
      <BackToCard />
      <PageIntro
        className="mt-2"
        kicker="Travel tools"
        title="Offline copy"
        description="The essentials are saved on this phone, so they open with no signal."
      />

      <section
        aria-labelledby="saved-heading"
        className="rounded-[28px] border border-border bg-card p-5 sm:p-6"
      >
        <div className="flex items-start gap-3.5 sm:gap-4">
          <span
            className="grid size-14 flex-none place-items-center rounded-[16px] bg-safe-soft text-primary"
            aria-hidden="true"
          >
            <CheckCircle2 className="size-8" />
          </span>
          <div className="min-w-0">
            <h2 id="saved-heading" className="font-display text-[25px] leading-tight font-bold text-primary sm:text-[28px]">
              Essentials saved on this phone
            </h2>
            <p className="mt-2 text-[19px] leading-relaxed text-foreground">
              Last updated <strong className="font-bold">{OFFLINE_COPY.lastUpdatedLabel}</strong>
            </p>
            <p className="mt-1 text-[18px] leading-relaxed text-muted-foreground">
              Saved from your record the last time you were online. Changes you make later need a connection to update
              this copy.
            </p>
          </div>
        </div>

        <h3 className="mt-5 text-[18px] leading-snug font-bold text-primary">What is saved</h3>
        <ul className="mt-2 divide-y divide-border border-y border-border">
          {OFFLINE_COPY.essentials.map((item) => (
            <li key={item.title} className="flex items-start gap-3 py-3">
              <Check className="mt-1 size-5 flex-none text-primary" strokeWidth={2.8} aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[18px] leading-snug font-bold text-foreground">{item.title}</p>
                <p className="mt-0.5 text-[18px] leading-snug text-muted-foreground">{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="no-signal-heading"
        className="mt-5 rounded-[28px] border border-border bg-card p-5 sm:p-6"
      >
        <SectionHeading
          icon={WifiOff}
          title="How the app looks with no signal"
          id="no-signal-heading"
          meta="A notice stays at the top and your saved essentials still open"
        />

        <figure>
          <div className="mx-auto max-w-md overflow-hidden rounded-[24px] border-2 border-primary bg-background">
            <div className="flex items-center justify-between gap-2 bg-primary px-3 py-3 text-primary-foreground">
              <span className="flex items-center gap-2">
                <span
                  className="grid size-8 flex-none place-items-center rounded-[9px] bg-background font-display text-[13px] font-bold text-primary"
                  aria-hidden="true"
                >
                  HP
                </span>
                <span className="font-display text-[16px] leading-tight font-bold whitespace-nowrap">
                  Health Passport
                </span>
              </span>
              <span className="inline-flex flex-none items-center gap-1.5 rounded-full border border-primary-foreground px-2.5 py-1 text-[16px] leading-tight font-bold whitespace-nowrap">
                <WifiOff className="size-4 flex-none" aria-hidden="true" />
                No signal
              </span>
            </div>
            <OfflineBanner className="px-4 py-3 sm:px-4" />
            <div className="space-y-3 p-4">
              <div className="rounded-2xl border-2 border-destructive bg-background p-3">
                <p className="flex items-center gap-2 text-[16px] leading-tight font-bold text-destructive">
                  <TriangleAlert className="size-5 flex-none" strokeWidth={2.4} aria-hidden="true" />
                  Severe allergy
                </p>
                <p className="mt-1 font-display text-[23px] leading-tight font-bold text-foreground">
                  Penicillin — anaphylaxis
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-background p-3">
                <p className="flex items-center gap-2 text-[16px] leading-tight font-bold text-primary">
                  <Pill className="size-5 flex-none" aria-hidden="true" />
                  Critical medicines
                </p>
                <p className="mt-1 text-[18px] leading-snug font-bold text-foreground">
                  Clopidogrel 75 mg — Blood thinner (antiplatelet)
                </p>
                <p className="mt-0.5 text-[18px] leading-snug text-foreground">Metformin 500 mg · Atorvastatin 20 mg</p>
              </div>
              <p className="text-[18px] leading-snug text-muted-foreground">
                Get help, Show a pharmacist and the trip checklist open from the Emergency tab as usual.
              </p>
            </div>
          </div>
          <figcaption className="mt-3 text-[18px] leading-relaxed text-muted-foreground">
            This is a preview. With no signal, the notice stays at the top of the app, and your saved copy opens without
            waiting.
          </figcaption>
        </figure>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background p-4">
            <h3 className="flex items-center gap-2 text-[18px] leading-snug font-bold text-primary">
              <CheckCircle2 className="size-5 flex-none" aria-hidden="true" />
              Works with no signal
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[18px] leading-snug text-foreground">
              <li>Wallet card details and emergency contact</li>
              <li>Allergies and current medicines</li>
              <li>Show a pharmacist, in Japanese</li>
              <li>Get help: 119, 110 and the insurer’s 24-hour line</li>
              <li>Trip checklist and insurance details</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <h3 className="flex items-center gap-2 text-[18px] leading-snug font-bold text-primary">
              <CloudOff className="size-5 flex-none" aria-hidden="true" />
              Needs a connection
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[18px] leading-snug text-foreground">
              <li>Opening your full record with an access code</li>
              <li>The official medicine rules page for Japan</li>
              <li>Updating this offline copy</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
