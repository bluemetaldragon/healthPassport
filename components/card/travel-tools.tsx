'use client'

import Link from 'next/link'
import { ChevronRight, CloudOff, ListChecks, PhoneCall, Pill, Plane, type LucideIcon } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { useHealthPassport } from '@/components/health-passport-provider'
import { CHECKLIST_ORDER, LOCAL_EMERGENCY, OFFLINE_COPY, TRIP } from '@/lib/travel-tools'

interface TravelToolLinkProps {
  href: string
  icon: LucideIcon
  title: string
  status: string
  description: string
}

function TravelToolLink({ href, icon: Icon, title, status, description }: TravelToolLinkProps) {
  return (
    <Link
      href={href}
      className="group flex h-full items-start gap-3.5 rounded-2xl border-2 border-input bg-background p-4 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
    >
      <span
        className="grid size-12 flex-none place-items-center rounded-[14px] bg-safe-soft text-primary"
        aria-hidden="true"
      >
        <Icon className="size-6" strokeWidth={2.1} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[21px] leading-tight font-bold text-primary">{title}</span>
        <span className="mt-1 block text-[18px] leading-snug font-bold text-foreground">{status}</span>
        <span className="mt-1 block text-[18px] leading-snug text-muted-foreground">{description}</span>
      </span>
      <ChevronRight
        className="mt-1 size-6 flex-none text-primary transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  )
}

export function TravelToolsSection() {
  const { tripChecklist } = useHealthPassport()
  const doneCount = CHECKLIST_ORDER.filter((id) => tripChecklist[id]).length

  return (
    <section
      id="travel-tools"
      aria-labelledby="travel-tools-heading"
      className="mt-7 scroll-mt-24 rounded-[28px] border border-border bg-card p-5 sm:p-6"
    >
      <SectionHeading
        icon={Plane}
        title="Travel tools"
        id="travel-tools-heading"
        meta={`For your trip to ${TRIP.country} · ${TRIP.destinations} · ${TRIP.datesLabel}`}
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        <li>
          <TravelToolLink
            href="/card/checklist"
            icon={ListChecks}
            title="Trip checklist"
            status={`${doneCount} of ${CHECKLIST_ORDER.length} done`}
            description="Days of supply against trip length, vaccines, insurance cover and medicine rules."
          />
        </li>
        <li>
          <TravelToolLink
            href="/card/pharmacist"
            icon={Pill}
            title="Show a pharmacist"
            status="Full screen, in Japanese"
            description="Your current medicines and strengths, made to hold up at the counter."
          />
        </li>
        <li>
          <TravelToolLink
            href="/card/help"
            icon={PhoneCall}
            title="Get help"
            status={`${LOCAL_EMERGENCY.country} ${LOCAL_EMERGENCY.ambulanceFire.number} · insurer 24-hour line`}
            description="Large one-tap call buttons for the local emergency number and your insurer."
          />
        </li>
        <li>
          <TravelToolLink
            href="/card/offline"
            icon={CloudOff}
            title="Offline copy"
            status={`Last updated ${OFFLINE_COPY.lastUpdatedShort}`}
            description="What is saved on this phone and how the app looks with no signal."
          />
        </li>
      </ul>
    </section>
  )
}
