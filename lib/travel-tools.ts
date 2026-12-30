import type { Medicine } from './health-data'

export const TRIP = {
  country: 'Japan',
  destinations: 'Tokyo & Kyoto',
  startLabel: '8 Apr 2027',
  endLabel: '19 Apr 2027',
  datesLabel: '8–19 Apr 2027',
  lengthDays: 12,
  supplyDays: 30,
} as const

export const TRIP_SUPPLY_SPARE_DAYS = TRIP.supplyDays - TRIP.lengthDays

export type ChecklistItemId = 'supply' | 'vaccines' | 'insurance' | 'medicine-rules'

export const CHECKLIST_ORDER: ChecklistItemId[] = ['supply', 'vaccines', 'insurance', 'medicine-rules']

export const DEFAULT_CHECKLIST: Record<ChecklistItemId, boolean> = {
  supply: true,
  vaccines: false,
  insurance: true,
  'medicine-rules': false,
}

export const CHECKLIST_TITLES: Record<ChecklistItemId, string> = {
  supply: 'Days of supply',
  vaccines: 'Vaccines',
  insurance: 'Insurance cover',
  'medicine-rules': 'Medicine rules',
}

export const DESTINATION_MEDICINE_RULES = {
  href: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iyakuhin/kojinyunyu/topics/tp010401-1_00001.html',
  authority: 'Ministry of Health, Labour and Welfare, Japan',
} as const

export const LOCAL_MEDICINE_GENERIC: Record<Medicine['id'], string> = {
  metformin: 'メトホルミン塩酸塩',
  atorvastatin: 'アトルバスタチンカルシウム水和物',
  clopidogrel: 'クロピドグレル硫酸塩',
}

export const LOCAL_MEDICINE_ORDER: Medicine['id'][] = ['clopidogrel', 'metformin', 'atorvastatin']

export const LOCAL_EMERGENCY = {
  country: 'Japan',
  ambulanceFire: { label: 'Ambulance or fire', number: '119', href: 'tel:119', localLabel: '救急・火事' },
  police: { label: 'Police', number: '110', href: 'tel:110', localLabel: '警察' },
} as const

export const OFFLINE_COPY = {
  lastUpdatedLabel: '29 Dec 2026 at 18:40',
  lastUpdatedShort: '29 Dec 2026, 18:40',
  essentials: [
    {
      title: 'Wallet card details',
      detail: 'Name, date of birth, phone number, emergency contact and blood group',
    },
    { title: 'Severe allergies', detail: 'Penicillin — anaphylaxis' },
    { title: 'Current medicines', detail: 'All 3 medicines, with generic names, strengths and doses' },
    { title: 'Show a pharmacist', detail: 'The full-screen Japanese medicine list' },
    { title: 'Get help', detail: 'Japan 119 and 110, and the insurer’s 24-hour line' },
    { title: 'Trip checklist', detail: 'Japan trip, supply, vaccines, insurance cover and the medicine rules link' },
  ],
} as const
