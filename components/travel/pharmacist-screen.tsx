'use client'

import { useEffect, useState } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'
import { BackToCard } from '@/components/travel/back-to-card'
import { MEDICINES, PATIENT } from '@/lib/health-data'
import { LOCAL_MEDICINE_GENERIC, LOCAL_MEDICINE_ORDER } from '@/lib/travel-tools'

const orderedMedicines = LOCAL_MEDICINE_ORDER.map((id) => MEDICINES.find((medicine) => medicine.id === id)).filter(
  (medicine): medicine is (typeof MEDICINES)[number] => Boolean(medicine),
)

export function PharmacistScreen() {
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    setCanFullscreen(typeof document.documentElement.requestFullscreen === 'function')
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await document.documentElement.requestFullscreen()
      }
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-4 pt-3 pb-2 sm:px-6 sm:pt-5">
        <BackToCard />
        {canFullscreen ? (
          <button type="button" onClick={toggleFullscreen} className="btn-secondary">
            {isFullscreen ? (
              <Minimize2 className="size-5" aria-hidden="true" />
            ) : (
              <Maximize2 className="size-5" aria-hidden="true" />
            )}
            {isFullscreen ? 'Exit full screen' : 'Full screen'}
          </button>
        ) : null}
      </div>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-1 pb-5 sm:px-6 sm:pt-2 sm:pb-8">
        <header className="border-b-2 border-primary pb-3 sm:pb-4">
          <p lang="ja" className="text-[20px] leading-tight font-bold text-primary sm:text-[24px]">
            薬剤師の方へ
          </p>
          <h1
            lang="ja"
            className="mt-1 font-display text-[32px] leading-tight font-bold text-balance text-primary sm:text-[46px]"
          >
            現在服用中のお薬
          </h1>
          <p className="mt-1.5 text-[18px] leading-snug text-muted-foreground sm:mt-2 sm:leading-relaxed">
            Show this screen at the pharmacy counter. Original names are shown alongside.
          </p>
        </header>

        <ul className="mt-3 flex-1 space-y-2.5 sm:mt-4 sm:space-y-4">
          {orderedMedicines.map((medicine) => (
            <li key={medicine.id} className="rounded-[24px] border-2 border-primary bg-card p-3.5 sm:p-6">
              <p
                lang="ja"
                className="font-display text-[28px] leading-[1.15] font-bold text-balance text-primary sm:text-[46px]"
              >
                {LOCAL_MEDICINE_GENERIC[medicine.id]}
              </p>
              <p
                lang="ja"
                className="mt-0.5 font-display text-[36px] leading-none font-bold text-foreground tabular-nums sm:mt-1 sm:text-[58px]"
              >
                {medicine.dose.replace(/\s+/g, '')}
              </p>
              <div className="mt-2 border-t border-border pt-2 sm:mt-3 sm:pt-3">
                <p className="text-[16px] leading-tight font-bold text-muted-foreground">Original name</p>
                <p className="mt-0.5 text-[20px] leading-snug font-bold text-foreground sm:text-[26px]">
                  {medicine.generic} {medicine.dose}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-3 text-[18px] leading-snug text-muted-foreground sm:mt-4">
          {PATIENT.name} · {orderedMedicines.length} current medicines
        </p>
      </main>
    </div>
  )
}
