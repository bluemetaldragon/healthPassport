import {
  Category,
  LabResult,
  PRESCRIPTIONS,
  VACCINES,
  VISITS,
  getPrescription,
} from './health-data'

export type TimelineTone = 'danger' | 'ok' | 'caution' | 'neutral'

export interface TimelineStatus {
  label: string
  tone: TimelineTone
}

export interface TimelineFile {
  src: string
  title: string
  label: string
}

export interface TimelineEntry {
  id: string
  category: Category
  dateISO: string
  dateLabel: string
  title: string
  meta: string
  summary: string
  file?: TimelineFile
  href?: string
  status?: TimelineStatus
  result?: LabResult
  details?: { label: string; value: string }[]
}

const RESULT_FLAG_LABELS: Record<LabResult['flag'], TimelineStatus> = {
  above: { label: 'Above range', tone: 'danger' },
  below: { label: 'Below range', tone: 'caution' },
  within: { label: 'Within range', tone: 'ok' },
}

function resultToEntry(result: LabResult): TimelineEntry {
  const waiting = result.confirmed === false
  const manual = result.source === 'manual'
  const sourceLabel = manual
    ? 'Entered by you by hand'
    : result.source === 'upload'
      ? 'Added by you from an upload'
      : 'Original lab report'

  return {
    id: result.id,
    category: 'result',
    dateISO: result.dateISO,
    dateLabel: result.dateLabel,
    title: manual
      ? `${result.marker} — ${result.displayValue} ${result.unit} (entered by you)`
      : `${result.marker} result — ${result.displayValue} ${result.unit}`.trim(),
    meta: manual ? 'Result · Entered by you' : `Lab result · ${result.lab}`,
    summary: `Lab reference range: ${result.refLabel}.`,
    file: result.file
      ? {
          src: result.file,
          title: `${result.marker} lab report — ${result.dateLabel}`,
          label: 'Lab report',
        }
      : undefined,
    status: waiting ? { label: 'Waiting for you to confirm', tone: 'caution' } : RESULT_FLAG_LABELS[result.flag],
    result,
    details: [
      { label: 'Result', value: `${result.displayValue} ${result.unit}` },
      ...(result.originalValue && result.originalUnit
        ? [{ label: 'Original unit', value: `Converted from ${result.originalValue} ${result.originalUnit}` }]
        : []),
      { label: 'Reference range', value: result.refLabel },
      { label: 'Laboratory', value: result.lab },
      { label: 'Ordered by', value: result.ordering },
      { label: 'Collected', value: result.dateLabel },
      { label: 'Source', value: sourceLabel },
    ],
  }
}

function prescriptionEntries(rxConfirmed: boolean): TimelineEntry[] {
  return PRESCRIPTIONS.map((p) => {
    const isMetformin = p.id === 'metformin-renewal'
    const confirmed = isMetformin ? rxConfirmed : p.status === 'confirmed'
    const unreadable = p.status === 'unreadable'

    return {
      id: `rx-${p.id}`,
      category: 'prescription',
      dateISO: p.dateISO,
      dateLabel: p.dateLabel,
      title: p.title,
      meta: unreadable
        ? `Prescription · ${p.prescriber} · ${p.prescriberRole}`
        : `Prescription · ${p.medicine} ${p.strength} · ${p.prescriber}`,
      summary: p.summary,
      file: { src: p.file, title: `${p.title} — prescription`, label: 'Prescription' },
      href: `/prescriptions/${p.id}`,
      status: unreadable
        ? { label: 'Image only', tone: 'caution' }
        : confirmed
          ? { label: 'Confirmed', tone: 'ok' }
          : { label: 'Unconfirmed', tone: 'caution' },
      details: unreadable
        ? [
            { label: 'Pharmacy', value: 'Tokyo Central Pharmacy, Shibuya' },
            { label: 'Prescriber', value: p.prescriber },
            { label: 'Date', value: p.dateLabel },
            { label: 'Text', value: 'Not read — original image only' },
          ]
        : undefined,
    } satisfies TimelineEntry
  })
}

function vaccineEntries(): TimelineEntry[] {
  return VACCINES.map((v) => ({
    id: v.timelineId,
    category: 'vaccine',
    dateISO: v.dateISO,
    dateLabel: v.dateLabel,
    title: v.name,
    meta: `Vaccine · ${v.place}`,
    summary: 'Recorded on the San Francisco Travel Clinic immunisation record.',
    file: { src: v.file, title: 'Immunisation record', label: 'Immunisation record' },
    details: [
      { label: 'Vaccine', value: v.name },
      { label: 'Given', value: v.dateLabel },
      { label: 'Clinic', value: v.place },
    ],
  }))
}

const FIXED_ENTRIES: TimelineEntry[] = [
  ...VISITS.map(
    (v): TimelineEntry => ({
      id: v.id,
      category: 'visit',
      dateISO: v.dateISO,
      dateLabel: v.dateLabel,
      title: v.title,
      meta: `Doctor visit · ${v.doctor} · ${v.place}`,
      summary: v.summary,
      href: `/interactions/${v.id}`,
    }),
  ),
  {
    id: 'scan-angiogram-2023',
    category: 'scan',
    dateISO: '2023-11-14',
    dateLabel: '14 Nov 2023',
    title: 'Coronary angiogram & stent',
    meta: 'Scan · Bay Heart Institute · Dr Marcus Whitfield',
    summary:
      'Single drug-eluting stent (3.0 × 18 mm) placed in the proximal left anterior descending artery. No other significant narrowings.',
    file: {
      src: '/documents/angiogram-report-2023.png',
      title: 'Coronary angiography and PCI — procedure report',
      label: 'Procedure report',
    },
    details: [
      { label: 'Procedure', value: 'Coronary angiography with percutaneous coronary intervention' },
      { label: 'Stent', value: 'One drug-eluting stent, proximal LAD, 3.0 × 18 mm' },
      { label: 'Operator', value: 'Dr Marcus Whitfield' },
      { label: 'Date', value: '14 Nov 2023' },
    ],
  },
  ...vaccineEntries(),
  {
    id: 'trip-japan-2025',
    category: 'trip',
    dateISO: '2025-10-17',
    dateLabel: '17–28 Oct 2025',
    title: 'Trip to Japan',
    meta: 'Trip · Tokyo & Kyoto',
    summary:
      'Twelve-day trip. Carried a 30-day supply of all medicines in their original boxes, plus this record and the Meridian Travel Health certificate.',
    file: {
      src: '/documents/travel-insurance-japan.png',
      title: 'Meridian Travel Health — travel insurance certificate',
      label: 'Travel insurance',
    },
    details: [
      { label: 'Destination', value: 'Japan — Tokyo & Kyoto' },
      { label: 'Dates', value: '17–28 Oct 2025' },
      { label: 'Insurance', value: 'Meridian Travel Health · MTH-4820-117' },
      { label: '24-hour line', value: '+44 20 7946 0812' },
      { label: 'Vaccines', value: 'Influenza and COVID-19 booster, 02 & 18 Oct 2025' },
    ],
  },
]

export function buildTimeline(results: LabResult[], rxConfirmed: boolean): TimelineEntry[] {
  const resultEntries = [...results]
    .sort((a, b) => {
      if (a.dateISO !== b.dateISO) return b.dateISO.localeCompare(a.dateISO)
      return a.marker.localeCompare(b.marker)
    })
    .map(resultToEntry)

  const all = [...resultEntries, ...FIXED_ENTRIES, ...prescriptionEntries(rxConfirmed)]
  return all.sort((a, b) => b.dateISO.localeCompare(a.dateISO))
}

export function groupByYear(entries: TimelineEntry[]): { year: string; entries: TimelineEntry[] }[] {
  const groups: { year: string; entries: TimelineEntry[] }[] = []
  for (const entry of entries) {
    const year = entry.dateISO.slice(0, 4)
    const last = groups[groups.length - 1]
    if (last && last.year === year) last.entries.push(entry)
    else groups.push({ year, entries: [entry] })
  }
  return groups
}

export const TIMELINE_TODAY_ISO = '2026-12-30'
const TIMELINE_SIX_MONTHS_ISO = '2026-06-30'
const TIMELINE_ONE_YEAR_ISO = '2025-12-30'

export interface TimelinePeriodOption {
  value: string
  label: string
}

export function timelinePeriodOptions(entries: TimelineEntry[]): TimelinePeriodOption[] {
  const years = Array.from(new Set(entries.map((entry) => entry.dateISO.slice(0, 4)))).sort((a, b) =>
    b.localeCompare(a),
  )
  return [
    { value: 'all', label: 'All time' },
    { value: '6m', label: 'Last 6 months' },
    { value: '1y', label: 'Last 12 months' },
    ...years.map((year) => ({ value: year, label: year })),
  ]
}

export function periodBounds(period: string): { start: string | null; end: string | null } {
  if (period === '6m') return { start: TIMELINE_SIX_MONTHS_ISO, end: TIMELINE_TODAY_ISO }
  if (period === '1y') return { start: TIMELINE_ONE_YEAR_ISO, end: TIMELINE_TODAY_ISO }
  if (/^\d{4}$/.test(period)) return { start: `${period}-01-01`, end: `${period}-12-31` }
  return { start: null, end: null }
}

export function filterEntriesByPeriod(entries: TimelineEntry[], period: string): TimelineEntry[] {
  const { start, end } = periodBounds(period)
  if (!start && !end) return entries
  return entries.filter((entry) => {
    if (start && entry.dateISO < start) return false
    if (end && entry.dateISO > end) return false
    return true
  })
}

export function getPrescriptionTimelineId(id: string): string {
  return `rx-${id}`
}

export function resolvePrescription(id: string) {
  return getPrescription(id)
}
