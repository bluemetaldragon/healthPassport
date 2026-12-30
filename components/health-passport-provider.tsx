'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { DocumentViewer, type ViewerDoc } from '@/components/document-viewer'
import {
  AccessLogEntry,
  DEFAULT_PUBLIC_FIELDS,
  INITIAL_ACCESS_LOG,
  INITIAL_RESULTS,
  LabResult,
  PRESCRIPTIONS,
  PublicFieldKey,
  RxDraftField,
} from '@/lib/health-data'
import { DEFAULT_CHECKLIST, type ChecklistItemId } from '@/lib/travel-tools'
import {
  DEFAULT_TRACKED_PARAMETER_IDS,
  PARAMETER_BY_ID,
  PARAMETER_SAMPLE_RESULTS,
  flagForValue,
  formatLabDate,
  isConfirmed,
} from '@/lib/parameters'

type CodeStatus = 'none' | 'active' | 'cancelled'
export type EffectiveCodeStatus = 'none' | 'active' | 'expired' | 'cancelled'

interface CodeState {
  status: CodeStatus
  code: string | null
  createdAt: number | null
  expiresAt: number | null
}

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: 'invalid' | 'expired' | 'cancelled' | 'none' }

interface AccessLogInput {
  who: string
  role: string
  action: string
  where: string
  kind: AccessLogEntry['kind']
}

interface ToastMessage {
  id: number
  message: string
  tone: 'success' | 'info' | 'caution'
}

interface ManualResultInput {
  parameterId: string
  dateISO: string
  value: number
}

interface HealthPassportContextValue {
  results: LabResult[]
  addUploadedResult: (result: LabResult) => void
  confirmResult: (id: string) => void
  addManualResult: (input: ManualResultInput) => LabResult | null
  trackedParameterIds: string[]
  pinParameter: (id: string) => void
  unpinParameter: (id: string) => void
  moveParameter: (id: string, direction: -1 | 1) => void
  metforminFields: RxDraftField[]
  metforminConfirmed: boolean
  metforminEditedKeys: string[]
  confirmMetformin: () => void
  saveMetforminEdits: (fields: RxDraftField[], editedKeys: string[]) => void
  medicineBoxPhoto: string | null
  setMedicineBoxPhoto: (src: string | null) => void
  publicFields: Record<PublicFieldKey, boolean>
  togglePublicField: (key: PublicFieldKey) => void
  codeState: CodeState
  getCodeStatus: (now: number) => EffectiveCodeStatus
  timeLeftMs: (now: number) => number
  createAccessCode: () => string
  cancelAccessCode: () => void
  verifyCode: (input: string) => VerifyResult
  unlocked: boolean
  accessLog: AccessLogEntry[]
  logAccess: (input: AccessLogInput) => void
  cardVersion: number
  replaceCard: () => void
  tripChecklist: Record<ChecklistItemId, boolean>
  toggleChecklistItem: (id: ChecklistItemId) => void
  notify: (message: string, tone?: ToastMessage['tone']) => void
  openDocument: (doc: ViewerDoc) => void
  closeDocument: () => void
}

const HealthPassportContext = createContext<HealthPassportContextValue | null>(null)

const INITIAL_METFORMIN_FIELDS: RxDraftField[] =
  PRESCRIPTIONS.find((p) => p.id === 'metformin-renewal')?.fields ?? []

const ACCESS_WINDOW_MS = 48 * 60 * 60 * 1000

function generateAccessCode() {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const values = new Uint32Array(1)
    window.crypto.getRandomValues(values)
    return String(100000 + (values[0] % 900000))
  }
  return String(Math.floor(100000 + Math.random() * 900000))
}

function makeLogId() {
  return `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function HealthPassportProvider({ children }: { children: React.ReactNode }) {
  const [results, setResults] = useState<LabResult[]>([...INITIAL_RESULTS, ...PARAMETER_SAMPLE_RESULTS])
  const [trackedParameterIds, setTrackedParameterIds] = useState<string[]>(DEFAULT_TRACKED_PARAMETER_IDS)
  const [metforminFields, setMetforminFields] = useState<RxDraftField[]>(INITIAL_METFORMIN_FIELDS)
  const [metforminConfirmed, setMetforminConfirmed] = useState(false)
  const [metforminEditedKeys, setMetforminEditedKeys] = useState<string[]>([])
  const [medicineBoxPhoto, setMedicineBoxPhotoState] = useState<string | null>(null)
  const [publicFields, setPublicFields] = useState<Record<PublicFieldKey, boolean>>(DEFAULT_PUBLIC_FIELDS)
  const [codeState, setCodeState] = useState<CodeState>({
    status: 'none',
    code: null,
    createdAt: null,
    expiresAt: null,
  })
  const [unlocked, setUnlocked] = useState(false)
  const [accessLog, setAccessLog] = useState<AccessLogEntry[]>(INITIAL_ACCESS_LOG)
  const [cardVersion, setCardVersion] = useState(1)
  const [tripChecklist, setTripChecklist] = useState<Record<ChecklistItemId, boolean>>(DEFAULT_CHECKLIST)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [viewerDoc, setViewerDoc] = useState<ViewerDoc | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [])

  const notify = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, tone })
    toastTimer.current = setTimeout(() => setToast(null), 3600)
  }, [])

  const logAccess = useCallback((input: AccessLogInput) => {
    setAccessLog((prev) => [
      {
        id: makeLogId(),
        who: input.who,
        role: input.role,
        action: input.action,
        at: 'Just now',
        where: input.where,
        kind: input.kind,
      },
      ...prev,
    ])
  }, [])

  const addUploadedResult = useCallback(
    (result: LabResult) => {
      setResults((prev) => {
        if (prev.some((r) => r.id === result.id)) return prev
        return [...prev, { ...result, confirmed: true }]
      })
      notify('Lab result added to your record.')
    },
    [notify],
  )

  const confirmResult = useCallback(
    (id: string) => {
      setResults((prev) => prev.map((result) => (result.id === id ? { ...result, confirmed: true } : result)))
      notify('Result confirmed. It now appears on the chart.')
    },
    [notify],
  )

  const addManualResult = useCallback(
    (input: ManualResultInput): LabResult | null => {
      const parameter = PARAMETER_BY_ID[input.parameterId]
      if (!parameter || !Number.isFinite(input.value) || input.value <= 0) return null

      const existing = results
        .filter((result) => result.parameterId === input.parameterId && result.source !== 'manual')
        .sort((a, b) => a.dateISO.localeCompare(b.dateISO))
      const rangeSource =
        [...existing].reverse().find((result) => isConfirmed(result)) ?? existing[existing.length - 1]
      const { dateLabel, shortDate } = formatLabDate(input.dateISO)
      const refLow = rangeSource?.refLow
      const refHigh = rangeSource?.refHigh
      const created: LabResult = {
        id: `manual-${input.parameterId}-${Date.now()}`,
        parameterId: input.parameterId,
        marker: parameter.name,
        value: input.value,
        displayValue: String(input.value),
        unit: parameter.unit,
        dateISO: input.dateISO,
        dateLabel,
        shortDate,
        refLow,
        refHigh,
        refLabel: rangeSource?.refLabel ?? 'No reference range on file',
        flag: rangeSource ? flagForValue(input.value, refLow, refHigh) : 'within',
        lab: 'Entered by you',
        ordering: 'Entered by you',
        note: rangeSource
          ? `Entered by you by hand. The reference range is from your most recent lab result (${rangeSource.lab}). It is not a personal target.`
          : 'Entered by you by hand. No lab reference range is on file for this test.',
        source: 'manual',
        confirmed: true,
      }
      setResults((prev) => [...prev, created])
      notify(`${parameter.name} result added by hand and labelled “Entered by you”.`)
      return created
    },
    [results, notify],
  )

  const pinParameter = useCallback(
    (id: string) => {
      const parameter = PARAMETER_BY_ID[id]
      if (!parameter) return
      setTrackedParameterIds((prev) => {
        if (prev.includes(id)) return prev
        return [...prev, id]
      })
      notify(`${parameter.name} added to My tracked parameters.`)
    },
    [notify],
  )

  const unpinParameter = useCallback(
    (id: string) => {
      const parameter = PARAMETER_BY_ID[id]
      if (!parameter) return
      setTrackedParameterIds((prev) => prev.filter((item) => item !== id))
      notify(`${parameter.name} unpinned. Its results are still in your record.`, 'info')
    },
    [notify],
  )

  const moveParameter = useCallback((id: string, direction: -1 | 1) => {
    setTrackedParameterIds((prev) => {
      const index = prev.indexOf(id)
      const target = index + direction
      if (index < 0 || target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }, [])

  const saveMetforminEdits = useCallback(
    (fields: RxDraftField[], editedKeys: string[]) => {
      setMetforminFields(fields)
      setMetforminEditedKeys(editedKeys)
      notify('Edits saved. Review the details and confirm when ready.', 'info')
    },
    [notify],
  )

  const confirmMetformin = useCallback(() => {
    setMetforminFields((prev) => prev.map((field) => ({ ...field, confidence: 'high' as const, hint: undefined })))
    setMetforminConfirmed(true)
    notify('Prescription confirmed and added as confirmed text.')
  }, [notify])

  const setMedicineBoxPhoto = useCallback(
    (src: string | null) => {
      setMedicineBoxPhotoState(src)
      if (src) notify('Medicine box photo added.')
    },
    [notify],
  )

  const togglePublicField = useCallback((key: PublicFieldKey) => {
    setPublicFields((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const getCodeStatus = useCallback(
    (now: number): EffectiveCodeStatus => {
      if (codeState.status === 'none') return 'none'
      if (codeState.status === 'cancelled') return 'cancelled'
      if (codeState.expiresAt !== null && now >= codeState.expiresAt) return 'expired'
      return 'active'
    },
    [codeState],
  )

  const timeLeftMs = useCallback(
    (now: number) => {
      if (codeState.expiresAt === null) return 0
      return Math.max(0, codeState.expiresAt - now)
    },
    [codeState],
  )

  const createAccessCode = useCallback(() => {
    const code = generateAccessCode()
    const now = Date.now()
    setCodeState({
      status: 'active',
      code,
      createdAt: now,
      expiresAt: now + ACCESS_WINDOW_MS,
    })
    setUnlocked(false)
    notify('Access code created. It works for 48 hours.')
    return code
  }, [notify])

  const cancelAccessCode = useCallback(() => {
    setCodeState((prev) => ({ ...prev, status: 'cancelled' }))
    setUnlocked(false)
    notify('Access code cancelled. It can no longer open your record.', 'info')
  }, [notify])

  const verifyCode = useCallback(
    (input: string): VerifyResult => {
      const normalized = input.replace(/\D/g, '')
      if (codeState.status === 'none' || !codeState.code) return { ok: false, reason: 'none' }
      if (codeState.status === 'cancelled') return { ok: false, reason: 'cancelled' }
      if (codeState.expiresAt !== null && Date.now() >= codeState.expiresAt) {
        return { ok: false, reason: 'expired' }
      }
      if (normalized !== codeState.code) return { ok: false, reason: 'invalid' }
      setUnlocked(true)
      logAccess({
        who: 'Access code holder',
        role: 'Shared full record',
        action: 'Opened your full record',
        where: 'With a 6-digit access code',
        kind: 'record',
      })
      return { ok: true }
    },
    [codeState, logAccess],
  )

  const replaceCard = useCallback(() => {
    setCardVersion((prev) => prev + 1)
    notify('New card created. The old QR code no longer opens your record.')
  }, [notify])

  const toggleChecklistItem = useCallback((id: ChecklistItemId) => {
    setTripChecklist((prev) => ({ ...prev, [id]: !prev[id] }))
  }, [])

  const openDocument = useCallback((doc: ViewerDoc) => setViewerDoc(doc), [])
  const closeDocument = useCallback(() => setViewerDoc(null), [])

  const value = useMemo<HealthPassportContextValue>(
    () => ({
      results,
      addUploadedResult,
      confirmResult,
      addManualResult,
      trackedParameterIds,
      pinParameter,
      unpinParameter,
      moveParameter,
      metforminFields,
      metforminConfirmed,
      metforminEditedKeys,
      confirmMetformin,
      saveMetforminEdits,
      medicineBoxPhoto,
      setMedicineBoxPhoto,
      publicFields,
      togglePublicField,
      codeState,
      getCodeStatus,
      timeLeftMs,
      createAccessCode,
      cancelAccessCode,
      verifyCode,
      unlocked,
      accessLog,
      logAccess,
      cardVersion,
      replaceCard,
      tripChecklist,
      toggleChecklistItem,
      notify,
      openDocument,
      closeDocument,
    }),
    [
      results,
      addUploadedResult,
      confirmResult,
      addManualResult,
      trackedParameterIds,
      pinParameter,
      unpinParameter,
      moveParameter,
      metforminFields,
      metforminConfirmed,
      metforminEditedKeys,
      confirmMetformin,
      saveMetforminEdits,
      medicineBoxPhoto,
      setMedicineBoxPhoto,
      publicFields,
      togglePublicField,
      codeState,
      getCodeStatus,
      timeLeftMs,
      createAccessCode,
      cancelAccessCode,
      verifyCode,
      unlocked,
      accessLog,
      logAccess,
      cardVersion,
      replaceCard,
      tripChecklist,
      toggleChecklistItem,
      notify,
      openDocument,
      closeDocument,
    ],
  )

  return (
    <HealthPassportContext.Provider value={value}>
      {children}
      {viewerDoc ? <DocumentViewer doc={viewerDoc} onClose={closeDocument} /> : null}
      {toast ? (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 top-[calc(5rem+env(safe-area-inset-top))] z-[130] mx-auto flex max-w-md items-start gap-3 rounded-2xl border-2 border-caution bg-caution-soft px-4 py-4 text-[18px] font-semibold text-caution shadow-[0_18px_50px_rgba(47,37,58,0.25)] sm:top-[5.5rem]"
        >
          {toast.tone === 'caution' ? (
            <CircleAlert className="mt-0.5 size-6 flex-none text-caution" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 size-6 flex-none text-caution" aria-hidden="true" />
          )}
          <p className="flex-1 leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="-m-1 grid size-12 flex-none place-items-center rounded-full text-caution transition hover:bg-caution-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caution"
            aria-label="Dismiss message"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </HealthPassportContext.Provider>
  )
}

export function useHealthPassport() {
  const context = useContext(HealthPassportContext)
  if (!context) {
    throw new Error('useHealthPassport must be used inside HealthPassportProvider')
  }
  return context
}
