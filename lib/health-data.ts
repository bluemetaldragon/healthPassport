export const PATIENT = {
  name: 'Maya Chen',
  firstName: 'Maya',
  dob: '12 March 1985',
  dobShort: '12 Mar 1985',
  age: 41,
  phone: '+1 415 555 0142',
  location: 'San Francisco, USA',
  bloodGroup: 'O positive (O+)',
  bloodGroupShort: 'O+',
  recordUpdated: '12 Nov 2026',
} as const

export const EMERGENCY_CONTACT = {
  name: 'Daniel Chen',
  initials: 'DC',
  relationship: 'Partner',
  phone: '+1 415 555 0188',
  phoneHref: 'tel:+14155550188',
} as const

export const INSURANCE = {
  provider: 'Meridian Travel Health',
  policy: 'MTH-4820-117',
  line: '+44 20 7946 0812',
  lineHref: 'tel:+442079460812',
  coverage: 'Emergency treatment, evacuation and repatriation worldwide.',
} as const

export interface Medicine {
  id: 'metformin' | 'atorvastatin' | 'clopidogrel'
  generic: string
  brand: string
  country: string
  dose: string
  form: string
  directions: string
  reason: string
  started: string
  prescriber: string
  critical: boolean
}

export const MEDICINES: Medicine[] = [
  {
    id: 'metformin',
    generic: 'Metformin',
    brand: 'Glucophage XR',
    country: 'United States',
    dose: '500 mg',
    form: 'Extended-release tablet',
    directions: 'One tablet twice daily with meals',
    reason: 'Type 2 diabetes',
    started: '09 Mar 2023',
    prescriber: 'Dr Elena Vasquez',
    critical: true,
  },
  {
    id: 'atorvastatin',
    generic: 'Atorvastatin',
    brand: 'Lipitor',
    country: 'United States',
    dose: '20 mg',
    form: 'Tablet',
    directions: 'One tablet once daily at bedtime',
    reason: 'Cholesterol lowering after a coronary stent',
    started: '14 Nov 2023',
    prescriber: 'Dr Marcus Whitfield',
    critical: true,
  },
  {
    id: 'clopidogrel',
    generic: 'Clopidogrel',
    brand: 'Plavix',
    country: 'United States',
    dose: '75 mg',
    form: 'Tablet',
    directions: 'One tablet once daily',
    reason: 'Clot prevention after a coronary stent',
    started: '14 Nov 2023',
    prescriber: 'Dr Marcus Whitfield',
    critical: true,
  },
]

export interface Allergy {
  id: string
  allergen: string
  severity: 'Severe' | 'Moderate' | 'Mild'
  reaction: string
  onset: string
  note: string
}

export const ALLERGIES: Allergy[] = [
  {
    id: 'penicillin',
    allergen: 'Penicillin',
    severity: 'Severe',
    reaction: 'Anaphylaxis — throat swelling and difficulty breathing',
    onset: 'June 2014',
    note: 'Reaction to a dental antibiotic. Avoid penicillins and check cross-reactivity before any antibiotic is prescribed.',
  },
]

export interface Condition {
  id: string
  name: string
  since: string
  detail: string
}

export const CONDITIONS: Condition[] = [
  {
    id: 'type-2-diabetes',
    name: 'Type 2 diabetes',
    since: '09 Mar 2023',
    detail: 'Managed by Dr Elena Vasquez at Northside Diabetes & Primary Care.',
  },
  {
    id: 'coronary-artery-disease',
    name: 'Coronary artery disease',
    since: '14 Nov 2023',
    detail: 'One drug-eluting stent in the left anterior descending (LAD) artery, placed at Bay Heart Institute.',
  },
]

export interface Implant {
  id: string
  name: string
  detail: string
  placed: string
  place: string
  doctor: string
}

export const IMPLANTS: Implant[] = [
  {
    id: 'coronary-stent',
    name: 'Coronary stent',
    detail: 'Drug-eluting stent · left anterior descending (LAD) artery · 3.0 × 18 mm.',
    placed: '14 Nov 2023',
    place: 'Bay Heart Institute',
    doctor: 'Dr Marcus Whitfield',
  },
]

export interface Vaccine {
  id: string
  timelineId: string
  name: string
  dateLabel: string
  dateISO: string
  place: string
  file: string
  fileTitle: string
}

export const VACCINES: Vaccine[] = [
  {
    id: 'flu',
    timelineId: 'vaccine-flu-2025',
    name: 'Influenza (2025–26 season)',
    dateLabel: '02 Oct 2025',
    dateISO: '2025-10-02',
    place: 'San Francisco Travel Clinic',
    file: '/documents/immunization-record.png',
    fileTitle: 'Immunisation record',
  },
  {
    id: 'covid',
    timelineId: 'vaccine-covid-2025',
    name: 'COVID-19 booster',
    dateLabel: '18 Oct 2025',
    dateISO: '2025-10-18',
    place: 'San Francisco Travel Clinic',
    file: '/documents/immunization-record.png',
    fileTitle: 'Immunisation record',
  },
]

export const VACCINES_NOT_FILLED_IN = ['Yellow fever']

export const HIDDEN_ITEMS = [
  { id: 'mental-health-note', label: 'Mental health note', added: '2021' },
]

export type Category = 'result' | 'visit' | 'prescription' | 'scan' | 'vaccine' | 'trip'

export const CATEGORY_LABELS: Record<Category, { singular: string; plural: string }> = {
  result: { singular: 'Result', plural: 'Results' },
  visit: { singular: 'Visit', plural: 'Visits' },
  prescription: { singular: 'Prescription', plural: 'Prescriptions' },
  scan: { singular: 'Scan', plural: 'Scans' },
  vaccine: { singular: 'Vaccine', plural: 'Vaccines' },
  trip: { singular: 'Trip', plural: 'Trips' },
}

export type LabMarker = string

export type LabFlag = 'above' | 'below' | 'within'

export interface LabResult {
  id: string
  parameterId: string
  marker: LabMarker
  value: number
  displayValue: string
  unit: string
  dateISO: string
  dateLabel: string
  shortDate: string
  refLow?: number
  refHigh?: number
  refLabel: string
  flag: LabFlag
  lab: string
  file?: string
  ordering: string
  note: string
  source: 'record' | 'upload' | 'manual'
  /** Missing or true means the result is confirmed. False means it is waiting for the user to confirm. */
  confirmed?: boolean
  originalValue?: string
  originalUnit?: string
}

const labNote =
  'Reference range is the laboratory’s range for this test. It is not a personal target.'

export const INITIAL_HBA1C_RESULTS: LabResult[] = [
  {
    id: 'hba1c-2023-03',
    marker: 'HbA1c',
    parameterId: 'hba1c',
    value: 8.4,
    displayValue: '8.4',
    unit: '%',
    dateISO: '2023-03-09',
    dateLabel: '09 Mar 2023',
    shortDate: 'Mar ’23',
    refLow: 4,
    refHigh: 5.6,
    refLabel: '4.0–5.6%',
    flag: 'above',
    lab: 'Northside Laboratories',
    file: '/documents/lab-report-2023-03.png',
    ordering: 'Dr Elena Vasquez',
    note: labNote,
    source: 'record',
  },
  {
    id: 'hba1c-2023-11',
    marker: 'HbA1c',
    parameterId: 'hba1c',
    value: 7.9,
    displayValue: '7.9',
    unit: '%',
    dateISO: '2023-11-16',
    dateLabel: '16 Nov 2023',
    shortDate: 'Nov ’23',
    refLow: 4,
    refHigh: 5.6,
    refLabel: '4.0–5.6%',
    flag: 'above',
    lab: 'Northside Laboratories',
    file: '/documents/lab-report-2023-11.png',
    ordering: 'Dr Elena Vasquez',
    note: labNote,
    source: 'record',
  },
  {
    id: 'hba1c-2024-06',
    marker: 'HbA1c',
    parameterId: 'hba1c',
    value: 7.5,
    displayValue: '7.5',
    unit: '%',
    dateISO: '2024-06-06',
    dateLabel: '06 Jun 2024',
    shortDate: 'Jun ’24',
    refLow: 4,
    refHigh: 5.6,
    refLabel: '4.0–5.6%',
    flag: 'above',
    lab: 'Northside Laboratories',
    file: '/documents/lab-report-2024-06.png',
    ordering: 'Dr Elena Vasquez',
    note: labNote,
    source: 'record',
  },
  {
    id: 'hba1c-2025-02',
    marker: 'HbA1c',
    parameterId: 'hba1c',
    value: 7.1,
    displayValue: '7.1',
    unit: '%',
    dateISO: '2025-02-14',
    dateLabel: '14 Feb 2025',
    shortDate: 'Feb ’25',
    refLow: 4,
    refHigh: 5.6,
    refLabel: '4.0–5.6%',
    flag: 'above',
    lab: 'Northside Laboratories',
    file: '/documents/lab-report-2025-02.png',
    ordering: 'Dr Elena Vasquez',
    note: labNote,
    source: 'record',
  },
  {
    id: 'hba1c-2025-10',
    marker: 'HbA1c',
    parameterId: 'hba1c',
    value: 6.8,
    displayValue: '6.8',
    unit: '%',
    dateISO: '2025-10-08',
    dateLabel: '08 Oct 2025',
    shortDate: 'Oct ’25',
    refLow: 4,
    refHigh: 5.6,
    refLabel: '4.0–5.6%',
    flag: 'above',
    lab: 'Northside Laboratories',
    file: '/documents/lab-report-2025-10.png',
    ordering: 'Dr Elena Vasquez',
    note: labNote,
    source: 'record',
  },
  {
    id: 'hba1c-2026-10',
    marker: 'HbA1c',
    parameterId: 'hba1c',
    value: 7.3,
    displayValue: '7.3',
    unit: '%',
    dateISO: '2026-10-21',
    dateLabel: '21 Oct 2026',
    shortDate: 'Oct ’26',
    refLow: 4,
    refHigh: 5.6,
    refLabel: '4.0–5.6%',
    flag: 'above',
    lab: 'Northside Laboratories',
    file: '/documents/lab-report-2026-10.png',
    ordering: 'Dr Elena Vasquez',
    note: labNote,
    source: 'record',
  },
]

export const LDL_RESULT: LabResult = {
  id: 'ldl-2026-10',
  parameterId: 'ldl',
  marker: 'LDL cholesterol',
  value: 2.4,
  displayValue: '2.4',
  unit: 'mmol/L',
  dateISO: '2026-10-21',
  dateLabel: '21 Oct 2026',
  shortDate: 'Oct ’26',
  refLabel: 'Below 3.0 mmol/L',
  flag: 'within',
  lab: 'Northside Laboratories',
  file: '/documents/lab-report-2026-10.png',
  ordering: 'Dr Elena Vasquez',
  note: 'Lab reference range: below 3.0 mmol/L. This is the only LDL cholesterol result in the record.',
  source: 'record',
}

export const INITIAL_RESULTS: LabResult[] = [...INITIAL_HBA1C_RESULTS, LDL_RESULT]

export const UPLOADED_RESULT_ID = 'hba1c-2026-11-28'

export type PrescriptionId =
  | 'metformin-renewal'
  | 'clopidogrel-2023'
  | 'atorvastatin-2023'
  | 'tokyo-handwritten'

export interface RxDraftField {
  key: string
  label: string
  value: string
  confidence: 'high' | 'check'
  hint?: string
}

export interface PrescriptionMeta {
  id: PrescriptionId
  title: string
  medicine: string
  strength: string
  brand?: string
  dateLabel: string
  dateISO: string
  file: string
  status: 'confirmed' | 'unconfirmed' | 'unreadable'
  summary: string
  prescriber: string
  prescriberRole: string
  fields: RxDraftField[]
  confirmedNote?: string
  imageOnly?: boolean
}

export const PRESCRIPTIONS: PrescriptionMeta[] = [
  {
    id: 'metformin-renewal',
    title: 'Metformin renewal',
    medicine: 'Metformin',
    strength: '500 mg',
    brand: 'Glucophage XR',
    dateLabel: '12 Nov 2026',
    dateISO: '2026-11-12',
    file: '/documents/prescription-metformin-renewal.png',
    status: 'unconfirmed',
    summary: 'Handwritten renewal from Dr Elena Vasquez for metformin 500 mg, twice daily with meals.',
    prescriber: 'Dr Elena Vasquez',
    prescriberRole: 'Northside Diabetes & Primary Care',
    fields: [
      { key: 'medicine', label: 'Medicine', value: 'Metformin', confidence: 'high' },
      { key: 'strength', label: 'Strength', value: '500 mg', confidence: 'high' },
      {
        key: 'form',
        label: 'Form',
        value: 'Extended-release tablet',
        confidence: 'check',
        hint: 'The original says “Metformin ER”. Check that this means extended-release.',
      },
      {
        key: 'directions',
        label: 'Directions',
        value: 'One tablet twice daily with meals',
        confidence: 'high',
      },
      {
        key: 'quantity',
        label: 'Quantity',
        value: '90-day supply',
        confidence: 'check',
        hint: 'The handwritten quantity “#180 · 90 day supply” is squeezed together.',
      },
      { key: 'prescriber', label: 'Prescribed by', value: 'Dr Elena Vasquez', confidence: 'high' },
      { key: 'date', label: 'Date prescribed', value: '12 Nov 2026', confidence: 'high' },
    ],
    confirmedNote: 'Checked against the original and confirmed by Maya Chen on 29 Dec 2026.',
  },
  {
    id: 'clopidogrel-2023',
    title: 'Clopidogrel',
    medicine: 'Clopidogrel',
    strength: '75 mg',
    brand: 'Plavix',
    dateLabel: '14 Nov 2023',
    dateISO: '2023-11-14',
    file: '/documents/prescription-clopidogrel-2023.png',
    status: 'confirmed',
    summary: 'Discharge prescription from Dr Marcus Whitfield after the coronary stent.',
    prescriber: 'Dr Marcus Whitfield',
    prescriberRole: 'Bay Heart Institute',
    fields: [
      { key: 'medicine', label: 'Medicine', value: 'Clopidogrel (Plavix)', confidence: 'high' },
      { key: 'strength', label: 'Strength', value: '75 mg', confidence: 'high' },
      { key: 'directions', label: 'Directions', value: 'Take 1 tablet once daily', confidence: 'high' },
      { key: 'quantity', label: 'Quantity', value: '30 tablets · 11 refills', confidence: 'high' },
      { key: 'prescriber', label: 'Prescribed by', value: 'Dr Marcus Whitfield', confidence: 'high' },
      { key: 'date', label: 'Date prescribed', value: '14 Nov 2023', confidence: 'high' },
    ],
    confirmedNote: 'Read from the original and confirmed by Maya Chen on 14 Nov 2023.',
  },
  {
    id: 'atorvastatin-2023',
    title: 'Atorvastatin',
    medicine: 'Atorvastatin',
    strength: '20 mg',
    brand: 'Lipitor',
    dateLabel: '14 Nov 2023',
    dateISO: '2023-11-14',
    file: '/documents/prescription-atorvastatin-2023.png',
    status: 'confirmed',
    summary: 'Discharge prescription from Dr Marcus Whitfield after the coronary stent.',
    prescriber: 'Dr Marcus Whitfield',
    prescriberRole: 'Bay Heart Institute',
    fields: [
      { key: 'medicine', label: 'Medicine', value: 'Atorvastatin (Lipitor)', confidence: 'high' },
      { key: 'strength', label: 'Strength', value: '20 mg', confidence: 'high' },
      {
        key: 'directions',
        label: 'Directions',
        value: 'Take 1 tablet once daily at bedtime',
        confidence: 'high',
      },
      { key: 'quantity', label: 'Quantity', value: '30 tablets · 11 refills', confidence: 'high' },
      { key: 'prescriber', label: 'Prescribed by', value: 'Dr Marcus Whitfield', confidence: 'high' },
      { key: 'date', label: 'Date prescribed', value: '14 Nov 2023', confidence: 'high' },
    ],
    confirmedNote: 'Read from the original and confirmed by Maya Chen on 14 Nov 2023.',
  },
  {
    id: 'tokyo-handwritten',
    title: 'Handwritten prescription — Tokyo',
    medicine: 'Unreadable',
    strength: '',
    dateLabel: '20 Oct 2025',
    dateISO: '2025-10-20',
    file: '/documents/prescription-tokyo-unreadable.png',
    status: 'unreadable',
    summary: 'Tokyo Central Pharmacy, Shibuya. The medicine name is handwritten and was not read by the AI.',
    prescriber: 'Shibuya Medical Clinic',
    prescriberRole: 'Tokyo, Japan',
    imageOnly: true,
    fields: [],
  },
]

export function getPrescription(id: string): PrescriptionMeta | undefined {
  return PRESCRIPTIONS.find((p) => p.id === id)
}

export interface VisitTranscriptLine {
  speaker: 'doctor' | 'patient'
  text: string
}

export interface Visit {
  id: string
  dateISO: string
  dateLabel: string
  weekday: string
  time: string
  duration: string
  title: string
  doctor: string
  doctorInitials: string
  specialty: string
  place: string
  address: string
  summary: string
  decisions: string[]
  transcript: VisitTranscriptLine[]
  linkedIds: string[]
}

export const VISITS: Visit[] = [
  {
    id: 'visit-2026-11-12',
    dateISO: '2026-11-12',
    dateLabel: '12 Nov 2026',
    weekday: 'Thursday',
    time: '10:30',
    duration: '28 min',
    title: 'Annual diabetes review',
    doctor: 'Dr Elena Vasquez',
    doctorInitials: 'EV',
    specialty: 'Diabetes & Primary Care',
    place: 'Northside Diabetes & Primary Care',
    address: '2200 Fulton Street, Suite 310, San Francisco',
    summary:
      'Reviewed the HbA1c rise from 6.8% to 7.3% over the past year, home glucose readings and current medicines. Renewed metformin on a paper prescription and referred Maya for annual eye screening.',
    decisions: [
      'Continue metformin 500 mg twice daily with meals.',
      'Renew metformin for 90 days — paper prescription issued.',
      'Refer for annual retinal eye screening.',
      'Repeat HbA1c, kidney function and cholesterol in about six months.',
    ],
    transcript: [
      { speaker: 'doctor', text: 'Thanks for coming in, Maya. How have things been since we last spoke?' },
      {
        speaker: 'patient',
        text: 'Mostly steady. My home readings are usually between 7 and 9 in the morning. I had a few higher ones around my trip to Japan last year.',
      },
      {
        speaker: 'doctor',
        text: 'Your HbA1c from 21 October came back at 7.3%. That is up from 6.8% in October 2025. The lab reference range is 4.0 to 5.6%.',
      },
      { speaker: 'patient', text: 'Is that a big change?' },
      {
        speaker: 'doctor',
        text: 'It is a small rise over a year, and it is worth looking at what has changed. Have there been changes to meals, activity or your medicine routine?',
      },
      {
        speaker: 'patient',
        text: 'I have been travelling more for work, so more restaurant meals. I do not think I have missed many doses.',
      },
      {
        speaker: 'doctor',
        text: 'Thanks. Let us go through your medicines. You are on metformin 500 mg twice daily with meals, atorvastatin 20 mg at night and clopidogrel 75 mg once daily.',
      },
      {
        speaker: 'patient',
        text: 'That is right. I sometimes take the metformin after breakfast rather than with it.',
      },
      {
        speaker: 'doctor',
        text: 'Noted. With the extended-release tablet, taking it with a meal is what we recommend. Let me know if it is causing stomach upset.',
      },
      { speaker: 'patient', text: 'No, it is fine.' },
      {
        speaker: 'doctor',
        text: 'I am going to renew your metformin for 90 days at the same strength. I have written it on a paper script — the pharmacy will stamp it when you drop it off.',
      },
      { speaker: 'patient', text: 'Can I upload a photo of the script to Health Passport?' },
      {
        speaker: 'doctor',
        text: 'Yes. Check that the dose reads 500 mg and that it says twice daily before you confirm it. The handwriting can be hard to read.',
      },
      {
        speaker: 'patient',
        text: 'Will I need blood tests again?',
      },
      {
        speaker: 'doctor',
        text: 'I would suggest repeating the HbA1c in about six months. I am also referring you for annual eye screening; that has not been recorded yet. We should check your kidney function and cholesterol at the same time.',
      },
      { speaker: 'patient', text: 'What about my other medicines?' },
      {
        speaker: 'doctor',
        text: 'Keep taking atorvastatin and clopidogrel as prescribed. I will leave those with your cardiologist. Any questions before you go?',
      },
      { speaker: 'patient', text: 'No, I think that is everything.' },
      {
        speaker: 'doctor',
        text: 'Good. The consultation is 28 minutes. I will send the renewal to your pharmacy and add the eye screening referral to your record.',
      },
    ],
    linkedIds: ['rx-metformin-renewal', 'hba1c-2026-10', 'ldl-2026-10'],
  },
  {
    id: 'visit-2023-11-14',
    dateISO: '2023-11-14',
    dateLabel: '14 Nov 2023',
    weekday: 'Tuesday',
    time: '07:50',
    duration: '22 min',
    title: 'Coronary angiogram and stent',
    doctor: 'Dr Marcus Whitfield',
    doctorInitials: 'MW',
    specialty: 'Interventional Cardiology',
    place: 'Bay Heart Institute',
    address: '1200 Marina Boulevard, San Francisco',
    summary:
      'Discussed the angiogram findings and plan before the procedure. A single narrowing in the left anterior descending artery was treated with one drug-eluting stent. Two new medicines were started before discharge.',
    decisions: [
      'One drug-eluting stent placed in the proximal left anterior descending (LAD) artery, 3.0 × 18 mm.',
      'Start clopidogrel 75 mg once daily.',
      'Start atorvastatin 20 mg once daily at bedtime.',
      'Continue metformin 500 mg twice daily.',
      'Cardiac rehabilitation referral; cardiology follow-up in 4 weeks.',
    ],
    transcript: [
      {
        speaker: 'doctor',
        text: 'Morning, Maya. We have your stress test results and the heart scan. Are you happy to go through the plan before we start?',
      },
      {
        speaker: 'patient',
        text: 'Yes. I have been getting tightness when I walk up hills. It stopped when I rested.',
      },
      {
        speaker: 'doctor',
        text: 'The angiogram shows one significant narrowing in the artery at the front of the heart, the left anterior descending artery. The other arteries look clear.',
      },
      { speaker: 'patient', text: 'Is that why I have been breathless?' },
      {
        speaker: 'doctor',
        text: 'The narrowing can reduce blood flow to the heart muscle when you exert yourself. We plan to place one drug-eluting stent to open it.',
      },
      { speaker: 'patient', text: 'What is a drug-eluting stent?' },
      {
        speaker: 'doctor',
        text: 'A small mesh tube that holds the artery open and slowly releases a medicine to help stop the artery narrowing again. It stays in place permanently.',
      },
      { speaker: 'patient', text: 'And the penicillin allergy?' },
      {
        speaker: 'doctor',
        text: 'We have noted it clearly. You will have antibiotics only if needed, and the team will avoid penicillin. Your anaphylaxis alert is on the front of the chart.',
      },
      { speaker: 'patient', text: 'What medicines will I need afterwards?' },
      {
        speaker: 'doctor',
        text: 'Clopidogrel 75 mg once daily to prevent clots on the stent, and atorvastatin 20 mg once daily at bedtime. You will already be on metformin for your diabetes, so that continues.',
      },
      { speaker: 'patient', text: 'How long will I take the clopidogrel?' },
      {
        speaker: 'doctor',
        text: 'That will be reviewed by your cardiologist. For now, the plan is to start it today and review at your follow-up. I will give you prescriptions for both new medicines before you go home.',
      },
      { speaker: 'patient', text: 'Okay. Will I be asleep?' },
      {
        speaker: 'doctor',
        text: 'You will be awake but sedated. The procedure usually takes around an hour. You can go home the same day.',
      },
      { speaker: 'patient', text: 'And the scar?' },
      {
        speaker: 'doctor',
        text: 'There will not be a visible scar. The catheter goes in through the wrist. We will give you a cardiac rehabilitation referral for afterwards.',
      },
      { speaker: 'patient', text: 'Alright. Let us do it.' },
      {
        speaker: 'doctor',
        text: 'Good. I will see you in recovery and go through the results before you leave.',
      },
    ],
    linkedIds: ['rx-clopidogrel-2023', 'rx-atorvastatin-2023', 'scan-angiogram-2023'],
  },
]

export function getVisit(id: string): Visit | undefined {
  return VISITS.find((v) => v.id === id)
}

export type PublicFieldKey =
  | 'allergies'
  | 'medicines'
  | 'implants'
  | 'conditions'
  | 'contact'
  | 'bloodGroup'

export const PUBLIC_FIELD_KEYS: PublicFieldKey[] = [
  'allergies',
  'medicines',
  'implants',
  'conditions',
  'contact',
  'bloodGroup',
]

export const PUBLIC_FIELD_META: Record<PublicFieldKey, { label: string; hint: string }> = {
  allergies: { label: 'Severe allergies', hint: 'Penicillin — anaphylaxis' },
  medicines: { label: 'Critical medicines', hint: 'Three current medicines, with doses' },
  implants: { label: 'Implants', hint: 'Coronary stent, placed Nov 2023' },
  conditions: { label: 'Key conditions', hint: 'Type 2 diabetes, coronary artery disease' },
  contact: { label: 'Emergency contact', hint: 'Daniel Chen’s name and phone number' },
  bloodGroup: { label: 'Blood group', hint: 'O positive (O+)' },
}

export const DEFAULT_PUBLIC_FIELDS: Record<PublicFieldKey, boolean> = {
  allergies: true,
  medicines: true,
  implants: true,
  conditions: true,
  contact: true,
  bloodGroup: true,
}

export interface UploadDraftField {
  key: string
  label: string
  value: string
  confidence: 'high' | 'check'
  hint?: string
}

export const SAMPLE_UPLOAD = {
  fileName: 'lab-report-28-nov-2026.jpg',
  fileMeta: '1.2 MB · 1 page · Uploaded 30 Dec 2026',
  fileSrc: '/documents/lab-report-2026-11-upload.png',
  fileTitle: 'Lab report — 28 Nov 2026',
  fileSubtitle: 'Northside Laboratories · HbA1c',
  fields: [
    { key: 'docType', label: 'Document type', value: 'Lab result', confidence: 'high' },
    { key: 'lab', label: 'Laboratory', value: 'Northside Laboratories', confidence: 'high' },
    {
      key: 'date',
      label: 'Collection date',
      value: '28 Nov 2026',
      confidence: 'check',
      hint: 'The printed day is faint.',
    },
    {
      key: 'hba1c',
      label: 'HbA1c',
      value: '7.0 %',
      confidence: 'check',
      hint: 'The decimal and final digit are faint on the print.',
    },
    { key: 'range', label: 'Reference range', value: '4.0–5.6 %', confidence: 'high' },
    { key: 'ordering', label: 'Ordered by', value: 'Dr Elena Vasquez', confidence: 'high' },
  ] as UploadDraftField[],
}

export interface AccessLogEntry {
  id: string
  who: string
  role: string
  action: string
  at: string
  where: string
  kind: 'record' | 'emergency'
}

export const INITIAL_ACCESS_LOG: AccessLogEntry[] = [
  {
    id: 'log-1',
    who: 'Dr Elena Vasquez',
    role: 'Northside Diabetes & Primary Care',
    action: 'Opened your full record',
    at: '12 Nov 2026, 16:04',
    where: 'With a 48-hour access code',
    kind: 'record',
  },
  {
    id: 'log-2',
    who: 'Daniel Chen',
    role: 'Emergency contact',
    action: 'Opened your emergency page',
    at: '22 Oct 2025, 09:37',
    where: 'Tokyo, Japan',
    kind: 'emergency',
  },
  {
    id: 'log-3',
    who: 'Maya Chen',
    role: 'You',
    action: 'Opened your emergency page',
    at: '22 Oct 2025, 09:36',
    where: 'Tokyo, Japan',
    kind: 'emergency',
  },
]

export const CARD_QR_FALLBACK_ORIGIN = 'https://healthpassport.example'
