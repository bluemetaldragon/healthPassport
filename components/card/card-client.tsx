'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FileText,
  Globe2,
  Lock,
  Minus,
  Printer,
  RefreshCw,
  ShieldCheck,
  Timer,
  TriangleAlert,
  X,
} from 'lucide-react'
import { Modal } from '@/components/modal'
import { PageIntro } from '@/components/page-intro'
import { SectionHeading } from '@/components/section-heading'
import { TravelToolsSection } from '@/components/card/travel-tools'
import { WalletCard } from '@/components/card/wallet-card'
import { useHealthPassport } from '@/components/health-passport-provider'
import { useNow } from '@/hooks/use-now'
import { useOrigin } from '@/hooks/use-origin'
import {
  CARD_QR_FALLBACK_ORIGIN,
  PUBLIC_FIELD_KEYS,
  PUBLIC_FIELD_META,
  type PublicFieldKey,
} from '@/lib/health-data'
import { formatCountdown, formatNowLabel } from '@/lib/format'
import { cn } from '@/lib/utils'

const ACCESS_WINDOW_MS = 48 * 60 * 60 * 1000

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function CardClient() {
  const {
    publicFields,
    togglePublicField,
    codeState,
    getCodeStatus,
    timeLeftMs,
    createAccessCode,
    cancelAccessCode,
    accessLog,
    cardVersion,
    replaceCard,
    notify,
  } = useHealthPassport()
  const now = useNow(1000)
  const origin = useOrigin(CARD_QR_FALLBACK_ORIGIN)
  const [replaceOpen, setReplaceOpen] = useState(false)
  const [cardNotice, setCardNotice] = useState<string | null>(null)
  const [portalReady, setPortalReady] = useState(false)

  useEffect(() => {
    setPortalReady(true)
  }, [])

  const status = now !== null ? getCodeStatus(now) : codeState.status === 'cancelled' ? 'cancelled' : 'none'
  const isActive = status === 'active' && Boolean(codeState.code)
  const msLeft = isActive && now !== null ? timeLeftMs(now) : 0
  const countdown = formatCountdown(msLeft)
  const progress = isActive ? Math.max(0, Math.min(100, (msLeft / ACCESS_WINDOW_MS) * 100)) : 0
  const qrUrl = `${origin}/emergency?card=${cardVersion}`
  const shownCount = PUBLIC_FIELD_KEYS.filter((key) => publicFields[key]).length
  const codeGroups = codeState.code ? `${codeState.code.slice(0, 3)} ${codeState.code.slice(3)}` : ''

  const handleCopy = async () => {
    if (!codeState.code) return
    try {
      await navigator.clipboard.writeText(codeState.code)
      notify('Access code copied.')
    } catch {
      notify('Could not copy automatically. Select the code and copy it.', 'caution')
    }
  }

  const handleReplace = () => {
    replaceCard()
    setReplaceOpen(false)
    setCardNotice('New card created. The old QR code no longer opens your emergency page.')
  }

  const handleToggle = (key: PublicFieldKey) => togglePublicField(key)

  return (
    <div>
      <PageIntro
        kicker="Emergency card"
        title="Your emergency card"
        description="A card that speaks for you when you can’t. Someone can scan the QR code to open a short emergency summary — no sign-in and no full record."
      />

      <div className="grid gap-7 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start lg:gap-9">
        <div>
          <div className="mx-auto w-full max-w-[400px] lg:mx-0">
            <WalletCard qrUrl={qrUrl} />
          </div>

          {cardNotice ? (
            <p
              role="status"
              className="mt-4 flex items-start gap-3 rounded-2xl border-2 border-primary bg-background px-4 py-3 text-[18px] leading-snug font-semibold text-foreground"
            >
              <CheckCircle2 className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
              {cardNotice}
            </p>
          ) : null}

          <div className="mx-auto mt-4 grid w-full max-w-[400px] grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 lg:mx-0">
            <button type="button" onClick={() => window.print()} className="btn-primary">
              <Printer className="size-5" aria-hidden="true" />
              Print wallet card
            </button>
            <button type="button" onClick={() => setReplaceOpen(true)} className="btn-secondary">
              <RefreshCw className="size-5" aria-hidden="true" />
              Replace lost card
            </button>
          </div>

          <p className="mx-auto mt-3 w-full max-w-[400px] text-[18px] leading-relaxed text-muted-foreground lg:mx-0">
            Keep this card in your wallet or behind your phone case. To print at wallet size, choose 100% scale. The
            card holds no passport or national ID number.
          </p>

          <Link
            href="/emergency"
            className="link-accent mx-auto mt-2 inline-flex min-h-12 w-full max-w-[400px] items-center justify-center gap-2 text-center lg:mx-0"
          >
            Preview what a scan opens
            <ArrowUpRight className="size-5 flex-none" aria-hidden="true" />
          </Link>
        </div>

        <div className="min-w-0 space-y-5">
          <section
            aria-labelledby="public-heading"
            className="rounded-[28px] border border-border bg-card p-5 sm:p-6"
          >
            <SectionHeading
              icon={Globe2}
              title="What the public page shows"
              id="public-heading"
              meta="Choose what a stranger sees when they scan your card"
              action={
                <span className="rounded-full border border-border bg-background px-3 py-1.5 text-[18px] font-bold text-foreground">
                  {shownCount} of {PUBLIC_FIELD_KEYS.length} shown
                </span>
              }
            />
            <ul className="divide-y divide-border">
              {PUBLIC_FIELD_KEYS.map((key) => {
                const meta = PUBLIC_FIELD_META[key]
                const checked = publicFields[key]
                return (
                  <li key={key} className="flex items-center justify-between gap-4 py-3.5 first:pt-0.5 last:pb-0.5">
                    <div className="min-w-0">
                      <p className="text-[18px] leading-snug font-bold text-foreground">{meta.label}</p>
                      <p className="mt-0.5 text-[18px] leading-snug text-muted-foreground">{meta.hint}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      aria-label={`${meta.label} on the public emergency page`}
                      onClick={() => handleToggle(key)}
                      className="group inline-flex min-h-12 flex-none items-center gap-2.5 rounded-xl py-1 pl-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span
                        className={cn(
                          'w-[4rem] text-right text-[16px] leading-tight font-bold',
                          checked ? 'text-primary' : 'text-foreground',
                        )}
                      >
                        {checked ? 'Shown' : 'Hidden'}
                      </span>
                      <span
                        className={cn(
                          'relative h-9 w-16 flex-none rounded-full border-2 transition-colors',
                          checked ? 'border-accent bg-accent' : 'border-input bg-background',
                        )}
                        aria-hidden="true"
                      >
                        <span
                          className={cn(
                            'absolute top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full bg-background shadow-sm transition-all duration-200',
                            checked ? 'left-[calc(100%-1.75rem)] text-accent' : 'left-1 text-foreground',
                          )}
                        >
                          {checked ? (
                            <Check className="size-4" strokeWidth={3} />
                          ) : (
                            <Minus className="size-4" strokeWidth={3} />
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 flex items-start gap-2 border-t border-border pt-4 text-[18px] leading-relaxed text-foreground">
              <Lock className="mt-0.5 size-4 flex-none text-primary" aria-hidden="true" />
              Your full record is never public. It always needs an access code, even if everything above is shown.
            </p>
          </section>

          <section
            id="access-code"
            aria-labelledby="access-heading"
            className="scroll-mt-24 rounded-[28px] border border-border bg-card p-5 sm:p-6"
          >
            <SectionHeading
              icon={ShieldCheck}
              title="Share your full record"
              id="access-heading"
              meta="A 6-digit code opens the read-only record for 48 hours"
            />

            {isActive && codeState.code ? (
              <div className="rounded-2xl border border-border bg-background p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[18px] leading-tight font-bold text-primary">Active access code</p>
                    <p className="mt-2 font-display text-[40px] leading-none font-bold text-primary tabular-nums">
                      <span className="sr-only">Access code: {codeState.code.split('').join(' ')}</span>
                      <span aria-hidden="true">{codeGroups}</span>
                    </p>
                  </div>
                  <button type="button" onClick={handleCopy} className="btn-secondary">
                    <Copy className="size-5" aria-hidden="true" />
                    Copy code
                  </button>
                </div>

                <div className="mt-4 rounded-2xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <p className="flex items-center gap-2 text-[18px] font-bold text-foreground">
                      <Timer className="size-5 text-primary" aria-hidden="true" />
                      Time left
                    </p>
                    <p className="font-display text-[24px] leading-none font-bold text-primary tabular-nums">
                      {countdown.hours} h {pad(countdown.minutes)} m{' '}
                      <span className="text-[18px] font-bold text-muted-foreground">{pad(countdown.seconds)} s</span>
                    </p>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-1000 ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="mt-3 text-[18px] leading-snug text-muted-foreground">
                    Expires {now !== null && codeState.expiresAt ? formatNowLabel(new Date(codeState.expiresAt)) : 'in 48 hours'}.
                    Creating a code starts a fresh 48-hour window.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button type="button" onClick={cancelAccessCode} className="btn-secondary">
                    <X className="size-5" strokeWidth={2.6} aria-hidden="true" />
                    Cancel code
                  </button>
                  <Link href="/record" className="btn-secondary">
                    Preview shared record page
                    <ArrowUpRight className="size-5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-background p-4 sm:p-5">
                <p className="flex items-start gap-2.5 text-[18px] leading-relaxed text-foreground">
                  <Lock className="mt-0.5 size-4 flex-none text-primary" aria-hidden="true" />
                  {status === 'expired'
                    ? 'Your last code expired after 48 hours. Create a new one to share your record again.'
                    : status === 'cancelled'
                      ? 'Your last code was cancelled and no longer works. Create a new one whenever you need it.'
                      : 'No active code right now. Create one when a doctor or clinic needs to read your full record.'}
                </p>
                <button type="button" onClick={createAccessCode} className="btn-primary mt-4">
                  <Timer className="size-5" aria-hidden="true" />
                  Create access code
                </button>
              </div>
            )}

            <div className="mt-4 space-y-2">
              <p className="text-[18px] leading-relaxed text-muted-foreground">
                Anyone with the 6 digits can open your full record until the time runs out or you cancel it. Share it
                only with the person who needs it — it is never printed on your card.
              </p>
              {isActive ? null : (
                <Link href="/record" className="link-accent inline-flex min-h-12 items-center gap-1.5">
                  Preview shared record page
                  <ArrowUpRight className="size-5 flex-none" aria-hidden="true" />
                </Link>
              )}
            </div>
          </section>

          <section
            aria-labelledby="log-heading"
            className="rounded-[28px] border border-border bg-card p-5 sm:p-6"
          >
            <SectionHeading
              icon={Eye}
              title="Who opened your record"
              id="log-heading"
              meta="Emergency page opens and full-record views, newest first"
            />
            <ul className="divide-y divide-border">
              {accessLog.map((entry) => (
                <li key={entry.id} className="flex gap-3.5 py-3.5 first:pt-0.5 last:pb-0.5">
                  <span
                    className={cn(
                      'mt-0.5 grid size-11 flex-none place-items-center rounded-full',
                      entry.kind === 'record' ? 'bg-primary text-primary-foreground' : 'bg-safe-soft text-primary',
                    )}
                    aria-hidden="true"
                  >
                    {entry.kind === 'record' ? (
                      <FileText className="size-[18px]" />
                    ) : (
                      <Eye className="size-[18px]" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[18px] leading-snug font-bold text-foreground">
                      {entry.who}{' '}
                      <span className="font-medium text-muted-foreground">· {entry.role}</span>
                    </p>
                    <p className="mt-0.5 text-[18px] leading-snug text-foreground">{entry.action}</p>
                    <p className="mt-1 text-[18px] leading-snug text-muted-foreground">
                      {entry.at} · {entry.where}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-start gap-2 border-t border-border pt-4 text-[18px] leading-relaxed text-foreground">
              <Lock className="mt-0.5 size-4 flex-none text-primary" aria-hidden="true" />
              Only you can see this log. It records the emergency page and the full record separately.
            </p>
          </section>
        </div>
      </div>

      <TravelToolsSection />

      {portalReady
        ? createPortal(
            <div id="print-root" aria-hidden="true">
              <WalletCard qrUrl={qrUrl} />
            </div>,
            document.body,
          )
        : null}

      <Modal
        open={replaceOpen}
        onClose={() => setReplaceOpen(false)}
        title="Replace your lost card?"
        description="Use this only if your card is lost or no longer in your control."
      >
        <div className="rounded-2xl border-2 border-caution bg-caution-soft p-4 text-[18px] leading-relaxed text-caution">
          <p className="flex items-start gap-2.5 font-bold text-caution">
            <TriangleAlert className="mt-0.5 size-6 flex-none text-caution" aria-hidden="true" />
            The QR code on the old card stops working straight away.
          </p>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-6">
            <li>A new card and a new QR code will be created.</li>
            <li>An old printed card will show “This card has been replaced”.</li>
            <li>Your record, access codes and emergency contact stay the same.</li>
          </ul>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setReplaceOpen(false)} className="btn-secondary">
            Keep current card
          </button>
          <button type="button" onClick={handleReplace} className="btn-primary">
            <RefreshCw className="size-5" aria-hidden="true" />
            Replace card
          </button>
        </div>
      </Modal>
    </div>
  )
}
