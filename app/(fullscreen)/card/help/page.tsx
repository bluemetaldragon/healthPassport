import type { Metadata } from 'next'
import { CloudOff, Phone, PhoneCall, ShieldCheck, Siren } from 'lucide-react'
import { BackToCard } from '@/components/travel/back-to-card'
import { LiveOfflineBanner } from '@/components/travel/offline-banner'
import { INSURANCE } from '@/lib/health-data'
import { LOCAL_EMERGENCY, TRIP } from '@/lib/travel-tools'

export const metadata: Metadata = {
  title: 'Get help',
  description:
    'One-tap call buttons for Japan’s emergency numbers (119 and 110) and Maya Chen’s insurer’s 24-hour line, +44 20 7946 0812.',
}

export default function GetHelpPage() {
  return (
    <div className="min-h-dvh bg-background">
      <LiveOfflineBanner />
      <main className="mx-auto w-full max-w-2xl px-4 pt-3 pb-10 sm:px-6 sm:pt-5">
        <BackToCard />

        <header className="mt-2 mb-6">
          <p className="mb-2 text-[18px] leading-snug font-bold text-primary">Travel tools</p>
          <h1 className="font-display text-[34px] leading-[1.1] font-bold text-balance text-primary sm:text-[44px]">
            Get help
          </h1>
          <p className="mt-3 text-[19px] leading-relaxed text-pretty text-muted-foreground">
            You are in {TRIP.country}. Tap a button to call.
          </p>
        </header>

        <section
          aria-labelledby="emergency-call-heading"
          className="rounded-[28px] border border-border bg-card p-5 sm:p-6"
        >
          <h2
            id="emergency-call-heading"
            className="flex items-center gap-3 font-display text-[23px] leading-tight font-bold text-primary sm:text-[25px]"
          >
            <span
              className="grid size-11 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary"
              aria-hidden="true"
            >
              <Siren className="size-6" strokeWidth={2.1} />
            </span>
            Emergency number in {LOCAL_EMERGENCY.country}
          </h2>

          <a
            href={LOCAL_EMERGENCY.ambulanceFire.href}
            aria-label={`Call ambulance or fire in ${LOCAL_EMERGENCY.country} at ${LOCAL_EMERGENCY.ambulanceFire.number}`}
            className="btn-primary mt-4 min-h-28 w-full flex-col gap-1.5 py-4"
          >
            <span className="flex items-center gap-2.5 text-[20px] leading-tight">
              <Phone className="size-6 flex-none" aria-hidden="true" />
              Call ambulance or fire
            </span>
            <span className="flex items-baseline gap-2.5">
              <span className="font-display text-[42px] leading-none font-bold tabular-nums">
                {LOCAL_EMERGENCY.ambulanceFire.number}
              </span>
              <span lang="ja" className="text-[20px] leading-tight font-bold">
                {LOCAL_EMERGENCY.ambulanceFire.localLabel}
              </span>
            </span>
          </a>

          <a
            href={LOCAL_EMERGENCY.police.href}
            aria-label={`Call police in ${LOCAL_EMERGENCY.country} at ${LOCAL_EMERGENCY.police.number}`}
            className="btn-secondary mt-3 min-h-20 w-full flex-col gap-1 py-3"
          >
            <span className="flex items-center gap-2.5 text-[19px] leading-tight">
              <Phone className="size-5 flex-none" aria-hidden="true" />
              Call police
            </span>
            <span className="flex items-baseline gap-2.5">
              <span className="font-display text-[30px] leading-none font-bold tabular-nums">
                {LOCAL_EMERGENCY.police.number}
              </span>
              <span lang="ja" className="text-[18px] leading-tight font-bold">
                {LOCAL_EMERGENCY.police.localLabel}
              </span>
            </span>
          </a>

          <p className="mt-3 text-[18px] leading-relaxed text-muted-foreground">
            {LOCAL_EMERGENCY.ambulanceFire.number} is for an ambulance or the fire service.{' '}
            {LOCAL_EMERGENCY.police.number} is for the police.
          </p>
        </section>

        <section
          aria-labelledby="insurer-call-heading"
          className="mt-5 rounded-[28px] border border-border bg-card p-5 sm:p-6"
        >
          <h2
            id="insurer-call-heading"
            className="flex items-center gap-3 font-display text-[23px] leading-tight font-bold text-primary sm:text-[25px]"
          >
            <span
              className="grid size-11 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary"
              aria-hidden="true"
            >
              <ShieldCheck className="size-6" strokeWidth={2.1} />
            </span>
            Insurer’s 24-hour line
          </h2>

          <p className="mt-3 text-[18px] leading-relaxed text-foreground">
            <strong className="font-bold">{INSURANCE.provider}</strong> · Policy {INSURANCE.policy}
          </p>
          <p className="mt-1 text-[18px] leading-relaxed text-muted-foreground">{INSURANCE.coverage}</p>

          <a
            href={INSURANCE.lineHref}
            aria-label={`Call the ${INSURANCE.provider} 24-hour line at ${INSURANCE.line}`}
            className="btn-primary mt-4 min-h-28 w-full flex-col gap-1.5 py-4"
          >
            <span className="flex items-center gap-2.5 text-[20px] leading-tight">
              <PhoneCall className="size-6 flex-none" aria-hidden="true" />
              Call the 24-hour line
            </span>
            <span className="font-display text-[26px] leading-tight font-bold tabular-nums whitespace-nowrap sm:text-[32px]">
              {INSURANCE.line}
            </span>
            <span className="text-[16px] leading-tight font-bold">Open 24 hours, every day</span>
          </a>
        </section>

        <p className="mt-4 flex items-start gap-2.5 text-[18px] leading-relaxed text-foreground">
          <CloudOff className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
          Both numbers are saved in your offline copy, so this screen works without a connection.
        </p>
      </main>
    </div>
  )
}
