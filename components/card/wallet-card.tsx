'use client'

import { QRCodeSVG } from 'qrcode.react'
import { ScanLine, TriangleAlert } from 'lucide-react'
import { EMERGENCY_CONTACT, MEDICINES, PATIENT } from '@/lib/health-data'

const clopidogrel = MEDICINES.find((medicine) => medicine.id === 'clopidogrel')
const otherMedicines = MEDICINES.filter((medicine) => medicine.id !== 'clopidogrel')

export function WalletCard({ qrUrl, className = '' }: { qrUrl: string; className?: string }) {
  return (
    <div
      className={`print-area relative overflow-hidden rounded-[26px] bg-primary p-5 text-primary-foreground shadow-[0_20px_50px_rgba(51,0,105,0.28)] sm:p-6 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 flex-none place-items-center rounded-[9px] bg-background font-display text-[13px] font-bold text-primary">
            HP
          </span>
          <div>
            <p className="font-display text-[16px] leading-tight font-bold text-primary-foreground">Health Passport</p>
            <p className="text-[12px] leading-tight font-semibold text-primary-foreground">Emergency card</p>
          </div>
        </div>
        <span className="rounded-full border border-primary-foreground px-2.5 py-1 text-[11px] leading-tight font-bold whitespace-nowrap text-primary-foreground">
          No sign-in
        </span>
      </div>

      <div className="mt-4 flex flex-col items-center">
        <div className="rounded-[14px] bg-white p-3">
          <QRCodeSVG
            value={qrUrl}
            size={132}
            level="M"
            marginSize={4}
            bgColor="#ffffff"
            fgColor="#000000"
            title="QR code to open Maya Chen’s public emergency page"
          />
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[13px] leading-tight font-bold text-primary-foreground">
          <ScanLine className="size-4" aria-hidden="true" />
          Scan to open emergency summary
        </p>
      </div>

      <div className="mt-4 border-t border-primary-foreground/25 pt-3">
        <p className="text-[11px] leading-tight font-semibold text-primary-foreground">Name</p>
        <p className="mt-0.5 font-display text-[28px] leading-tight font-bold text-primary-foreground">{PATIENT.name}</p>

        <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[14px] leading-tight">
          <div>
            <dt className="text-[11px] leading-tight font-semibold text-primary-foreground">Date of birth</dt>
            <dd className="mt-0.5 font-bold text-primary-foreground">{PATIENT.dobShort}</dd>
          </div>
          <div>
            <dt className="text-[11px] leading-tight font-semibold text-primary-foreground">Phone</dt>
            <dd className="mt-0.5 font-bold text-primary-foreground tabular-nums">{PATIENT.phone}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[11px] leading-tight font-semibold text-primary-foreground">Emergency contact</dt>
            <dd className="mt-0.5 font-bold text-primary-foreground">
              {EMERGENCY_CONTACT.name} · {EMERGENCY_CONTACT.relationship} ·{' '}
              <span className="tabular-nums">{EMERGENCY_CONTACT.phone}</span>
            </dd>
          </div>
        </dl>

        <div className="mt-3 rounded-[12px] border-2 border-destructive bg-background p-2.5 text-destructive">
          <p className="flex items-center gap-1.5 text-[13px] leading-tight font-bold text-destructive">
            <TriangleAlert className="size-4 flex-none" strokeWidth={2.5} aria-hidden="true" />
            Severe allergy
          </p>
          <p className="mt-1 text-[16px] leading-tight font-bold text-foreground">Penicillin — anaphylaxis</p>
        </div>

        <div className="mt-3">
          <p className="text-[11px] leading-tight font-semibold text-primary-foreground">Critical medicines</p>
          {clopidogrel ? (
            <p className="mt-0.5 text-[15px] leading-tight font-bold text-primary-foreground">
              {clopidogrel.generic} {clopidogrel.dose} — Blood thinner (antiplatelet)
            </p>
          ) : null}
          <p className="mt-1.5 text-[11px] leading-tight font-semibold text-primary-foreground">Other medicines</p>
          <p className="mt-0.5 text-[14px] leading-snug font-bold text-primary-foreground">
            {otherMedicines.map((medicine) => `${medicine.generic} ${medicine.dose}`).join(' · ')}
          </p>
        </div>

        <div className="mt-3 flex items-end justify-between gap-4 border-t border-primary-foreground/25 pt-3">
          <div>
            <p className="text-[11px] leading-tight font-semibold text-primary-foreground">Blood group</p>
            <p className="mt-0.5 font-display text-[28px] leading-none font-bold text-primary-foreground">
              {PATIENT.bloodGroupShort}
            </p>
          </div>
          <p className="max-w-[170px] text-right text-[11px] leading-snug text-primary-foreground">
            If found, please call the emergency contact above.
          </p>
        </div>
      </div>
    </div>
  )
}
