'use client'

import {
  BookOpenCheck,
  Check,
  Circle,
  ExternalLink,
  ListChecks,
  Package,
  ShieldCheck,
  Syringe,
  type LucideIcon,
} from 'lucide-react'
import { PageIntro } from '@/components/page-intro'
import { SectionHeading } from '@/components/section-heading'
import { StatusPill } from '@/components/status-pill'
import { BackToCard } from '@/components/travel/back-to-card'
import { useHealthPassport } from '@/components/health-passport-provider'
import { INSURANCE, VACCINES, VACCINES_NOT_FILLED_IN } from '@/lib/health-data'
import {
  CHECKLIST_ORDER,
  CHECKLIST_TITLES,
  DESTINATION_MEDICINE_RULES,
  TRIP,
  TRIP_SUPPLY_SPARE_DAYS,
  type ChecklistItemId,
} from '@/lib/travel-tools'

const ITEM_ICONS: Record<ChecklistItemId, LucideIcon> = {
  supply: Package,
  vaccines: Syringe,
  insurance: ShieldCheck,
  'medicine-rules': BookOpenCheck,
}

const supplyBarWidth = `${Math.min(100, (TRIP.lengthDays / TRIP.supplyDays) * 100)}%`

function ItemBody({ id }: { id: ChecklistItemId }) {
  if (id === 'supply') {
    return (
      <>
        <p className="mt-2 text-[18px] leading-relaxed text-foreground">
          Your trip is <strong className="font-bold">{TRIP.lengthDays} days</strong>. You have{' '}
          <strong className="font-bold">{TRIP.supplyDays} days of supply</strong> for all three medicines —{' '}
          <strong className="font-bold">{TRIP_SUPPLY_SPARE_DAYS} days more</strong> than the trip.
        </p>
        <div className="mt-3 space-y-2.5" aria-hidden="true">
          <div>
            <div className="flex items-baseline justify-between gap-3 text-[16px] leading-tight font-bold text-foreground">
              <span>Trip length</span>
              <span className="tabular-nums">{TRIP.lengthDays} days</span>
            </div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-border">
              <div className="h-full rounded-full bg-foreground" style={{ width: supplyBarWidth }} />
            </div>
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-3 text-[16px] leading-tight font-bold text-foreground">
              <span>Days of supply you have</span>
              <span className="tabular-nums">{TRIP.supplyDays} days</span>
            </div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-border">
              <div className="h-full w-full rounded-full bg-primary" />
            </div>
          </div>
        </div>
      </>
    )
  }

  if (id === 'vaccines') {
    return (
      <>
        <p className="mt-2 text-[18px] leading-relaxed text-foreground">
          <strong className="font-bold">Recorded:</strong>{' '}
          {VACCINES.map((vaccine) => `${vaccine.name}, ${vaccine.dateLabel}`).join('; ')}.
        </p>
        <p className="mt-1 text-[18px] leading-relaxed text-foreground">
          <strong className="font-bold">Not filled in:</strong> {VACCINES_NOT_FILLED_IN.join(', ')}.
        </p>
      </>
    )
  }

  if (id === 'insurance') {
    return (
      <>
        <p className="mt-2 text-[18px] leading-relaxed text-foreground">
          <strong className="font-bold">{INSURANCE.provider}</strong> · Policy {INSURANCE.policy}
        </p>
        <p className="mt-1 text-[18px] leading-relaxed text-foreground">{INSURANCE.coverage}</p>
      </>
    )
  }

  return (
    <a
      href={DESTINATION_MEDICINE_RULES.href}
      target="_blank"
      rel="noopener noreferrer"
      className="link-accent mt-2 inline-flex min-h-12 items-center gap-2 text-left"
    >
      <ExternalLink className="size-5 flex-none" aria-hidden="true" />
      <span>
        Medicine rules for {TRIP.country} — official page from the {DESTINATION_MEDICINE_RULES.authority} (opens in a
        new tab)
      </span>
    </a>
  )
}

export function TripChecklist() {
  const { tripChecklist, toggleChecklistItem, notify } = useHealthPassport()
  const doneCount = CHECKLIST_ORDER.filter((id) => tripChecklist[id]).length

  const handleToggle = (id: ChecklistItemId) => {
    const next = !tripChecklist[id]
    toggleChecklistItem(id)
    notify(`${CHECKLIST_TITLES[id]} marked as ${next ? 'done' : 'to do'}.`)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <BackToCard />
      <PageIntro
        className="mt-2"
        kicker="Travel tools"
        title="Trip checklist"
        description={`What is done and what is still to do before your trip to ${TRIP.country}.`}
      />

      <section
        aria-labelledby="checklist-heading"
        className="rounded-[28px] border border-border bg-card p-5 sm:p-6"
      >
        <SectionHeading
          icon={ListChecks}
          title={`${TRIP.country} trip`}
          id="checklist-heading"
          meta={`${TRIP.destinations} · ${TRIP.datesLabel} · ${TRIP.lengthDays} days`}
          action={
            <span className="rounded-full border border-border bg-background px-3 py-1.5 text-[18px] leading-tight font-bold text-foreground">
              {doneCount} of {CHECKLIST_ORDER.length} done
            </span>
          }
        />

        <div className="mb-4">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={CHECKLIST_ORDER.length}
            aria-valuenow={doneCount}
            aria-label="Trip checklist progress"
            className="h-3 overflow-hidden rounded-full bg-border"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300"
              style={{ width: `${(doneCount / CHECKLIST_ORDER.length) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-[18px] leading-snug text-foreground" aria-live="polite">
            {doneCount} of {CHECKLIST_ORDER.length} items done
            {doneCount === CHECKLIST_ORDER.length ? '. Everything is ready.' : '.'}
          </p>
        </div>

        <ul className="space-y-3">
          {CHECKLIST_ORDER.map((id) => {
            const done = tripChecklist[id]
            const Icon = ITEM_ICONS[id]
            return (
              <li key={id} className="rounded-2xl border border-border bg-background p-4 sm:p-5">
                <div className="flex items-start gap-3 sm:gap-4">
                  <span
                    className="grid size-11 flex-none place-items-center rounded-[12px] bg-safe-soft text-primary"
                    aria-hidden="true"
                  >
                    <Icon className="size-6" strokeWidth={2.1} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                      <h2 className="font-display text-[22px] leading-tight font-bold text-primary">
                        {CHECKLIST_TITLES[id]}
                      </h2>
                      <StatusPill tone={done ? 'ok' : 'caution'} icon={done ? Check : Circle} size="md">
                        {done ? 'Done' : 'To do'}
                      </StatusPill>
                    </div>

                    <ItemBody id={id} />

                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => handleToggle(id)}
                        aria-label={`${CHECKLIST_TITLES[id]}: mark as ${done ? 'to do' : 'done'}`}
                        className="btn-secondary"
                      >
                        {done ? (
                          <Circle className="size-5" strokeWidth={2.4} aria-hidden="true" />
                        ) : (
                          <Check className="size-5" strokeWidth={2.6} aria-hidden="true" />
                        )}
                        {done ? 'Mark as to do' : 'Mark as done'}
                      </button>
                      {id === 'medicine-rules' ? (
                        <span className="text-[16px] leading-snug font-semibold text-muted-foreground">
                          Link only · needs a connection
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
