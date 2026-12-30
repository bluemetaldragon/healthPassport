import type { LabFlag, LabResult } from './health-data'

/** The record is a snapshot taken on this date, so relative filters stay stable. */
export const PARAMETER_TODAY_ISO = '2026-12-30'

export const PARAMETER_GROUPS = [
  'Blood count',
  'Sugar',
  'Cholesterol',
  'Kidney',
  'Liver',
  'Thyroid',
  'Vitamins',
] as const

export type ParameterGroup = (typeof PARAMETER_GROUPS)[number]

export interface ParameterDef {
  id: string
  name: string
  group: ParameterGroup
  unit: string
  aliases: string[]
  about: string
}

export const PARAMETERS: ParameterDef[] = [
  {
    id: 'hba1c',
    name: 'HbA1c',
    group: 'Sugar',
    unit: '%',
    aliases: ['A1c', 'glycated haemoglobin', 'glycated hemoglobin', 'haemoglobin A1c', 'hemoglobin A1c'],
    about: 'HbA1c reflects average blood glucose over the previous 2–3 months.',
  },
  {
    id: 'wbc',
    name: 'WBC count',
    group: 'Blood count',
    unit: '×10⁹/L',
    aliases: ['leukocytes', 'white blood cells', 'white blood cell count', 'white cell count', 'WBC'],
    about: 'White blood cells are part of the immune system. Laboratories use slightly different ranges.',
  },
  {
    id: 'hemoglobin',
    name: 'Haemoglobin',
    group: 'Blood count',
    unit: 'g/L',
    aliases: ['Hb', 'Hgb', 'hemoglobin'],
    about: 'Haemoglobin carries oxygen in red blood cells.',
  },
  {
    id: 'platelets',
    name: 'Platelets',
    group: 'Blood count',
    unit: '×10⁹/L',
    aliases: ['PLT', 'thrombocytes'],
    about: 'Platelets help blood to clot.',
  },
  {
    id: 'fasting-glucose',
    name: 'Fasting glucose',
    group: 'Sugar',
    unit: 'mmol/L',
    aliases: ['glucose', 'blood sugar', 'fasting blood glucose', 'fasting blood sugar', 'FBG'],
    about: 'Blood glucose measured after not eating for at least 8 hours.',
  },
  {
    id: 'ldl',
    name: 'LDL cholesterol',
    group: 'Cholesterol',
    unit: 'mmol/L',
    aliases: ['LDL', 'LDL-C', 'LDL cholesterol', 'bad cholesterol', 'low density lipoprotein'],
    about: 'Low-density lipoprotein cholesterol is one of the cholesterol measures in a lipid panel.',
  },
  {
    id: 'hdl',
    name: 'HDL cholesterol',
    group: 'Cholesterol',
    unit: 'mmol/L',
    aliases: ['HDL', 'HDL-C', 'good cholesterol', 'high density lipoprotein'],
    about: 'High-density lipoprotein cholesterol is one of the cholesterol measures in a lipid panel.',
  },
  {
    id: 'triglycerides',
    name: 'Triglycerides',
    group: 'Cholesterol',
    unit: 'mmol/L',
    aliases: ['TG', 'triglyceride'],
    about: 'Triglycerides are a type of fat measured in a lipid panel.',
  },
  {
    id: 'creatinine',
    name: 'Creatinine',
    group: 'Kidney',
    unit: 'µmol/L',
    aliases: ['serum creatinine'],
    about: 'Creatinine is a waste product filtered by the kidneys.',
  },
  {
    id: 'egfr',
    name: 'eGFR',
    group: 'Kidney',
    unit: 'mL/min/1.73 m²',
    aliases: ['estimated glomerular filtration rate', 'GFR', 'kidney function'],
    about: 'eGFR is an estimate of how well the kidneys filter, calculated from creatinine.',
  },
  {
    id: 'alt',
    name: 'ALT',
    group: 'Liver',
    unit: 'U/L',
    aliases: ['alanine aminotransferase', 'alanine transaminase', 'SGPT'],
    about: 'ALT is a liver enzyme measured in a liver panel.',
  },
  {
    id: 'ast',
    name: 'AST',
    group: 'Liver',
    unit: 'U/L',
    aliases: ['aspartate aminotransferase', 'aspartate transaminase', 'SGOT'],
    about: 'AST is an enzyme found in the liver and other tissues.',
  },
  {
    id: 'tsh',
    name: 'TSH',
    group: 'Thyroid',
    unit: 'mU/L',
    aliases: ['thyroid stimulating hormone', 'thyrotropin'],
    about: 'TSH is a hormone that signals the thyroid gland.',
  },
  {
    id: 'vitamin-d',
    name: 'Vitamin D',
    group: 'Vitamins',
    unit: 'nmol/L',
    aliases: ['25-OH vitamin D', '25-hydroxyvitamin D', 'cholecalciferol'],
    about: 'Vitamin D is usually measured as 25-OH vitamin D.',
  },
  {
    id: 'vitamin-b12',
    name: 'Vitamin B12',
    group: 'Vitamins',
    unit: 'pmol/L',
    aliases: ['B12', 'vitamin B-12', 'cobalamin'],
    about: 'Vitamin B12 is measured as part of a vitamin panel.',
  },
]

export const PARAMETER_BY_ID: Record<string, ParameterDef> = Object.fromEntries(
  PARAMETERS.map((parameter) => [parameter.id, parameter]),
)

export const DEFAULT_TRACKED_PARAMETER_IDS = ['hba1c', 'wbc', 'ldl']

export const FLAG_LABELS: Record<LabFlag, string> = {
  above: 'Above range',
  below: 'Below range',
  within: 'Within range',
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatLabDate(dateISO: string) {
  const [year, month, day] = dateISO.split('-')
  const monthName = MONTH_SHORT[Number(month) - 1] ?? ''
  return {
    dateLabel: `${day} ${monthName} ${year}`,
    shortDate: `${monthName} ’${year.slice(-2)}`,
  }
}

export function flagForValue(value: number, refLow?: number, refHigh?: number): LabFlag {
  if (refHigh !== undefined && value > refHigh) return 'above'
  if (refLow !== undefined && value < refLow) return 'below'
  return 'within'
}

export function isConfirmed(result: LabResult) {
  return result.confirmed !== false
}

const NORTHSIDE = 'Northside Laboratories'
const BAY = 'Bay Medical Laboratory'

const northsideNote =
  'Reference range is Northside Laboratories’ range for this test. It is not a personal target.'
const bayNote = 'Reference range is Bay Medical Laboratory’s range for this test. It is not a personal target.'

interface ResultSeed {
  id: string
  dateISO: string
  value: number
  lab: string
  refLabel: string
  refLow?: number
  refHigh?: number
  file?: string
  ordering?: string
  note?: string
  source?: LabResult['source']
  confirmed?: boolean
  originalValue?: string
  originalUnit?: string
}

function makeResult(parameterId: string, seed: ResultSeed): LabResult {
  const parameter = PARAMETER_BY_ID[parameterId]
  const { dateLabel, shortDate } = formatLabDate(seed.dateISO)
  return {
    id: seed.id,
    parameterId,
    marker: parameter.name,
    value: seed.value,
    displayValue: String(seed.value),
    unit: parameter.unit,
    dateISO: seed.dateISO,
    dateLabel,
    shortDate,
    refLow: seed.refLow,
    refHigh: seed.refHigh,
    refLabel: seed.refLabel,
    flag: flagForValue(seed.value, seed.refLow, seed.refHigh),
    lab: seed.lab,
    file: seed.file,
    ordering: seed.ordering ?? 'Dr Elena Vasquez',
    note: seed.note ?? northsideNote,
    source: seed.source ?? 'record',
    confirmed: seed.confirmed ?? true,
    originalValue: seed.originalValue,
    originalUnit: seed.originalUnit,
  }
}

/**
 * Five sample WBC results from two laboratories with slightly different ranges.
 * The newest result is waiting for the user to confirm it, so it stays off the chart.
 */
export const WBC_SAMPLE_RESULTS: LabResult[] = [
  makeResult('wbc', {
    id: 'wbc-2024-05-14',
    dateISO: '2024-05-14',
    value: 6.2,
    lab: NORTHSIDE,
    refLow: 4.0,
    refHigh: 11.0,
    refLabel: '4.0–11.0 ×10⁹/L',
    file: '/documents/wbc-report-2024-05-14.png',
  }),
  makeResult('wbc', {
    id: 'wbc-2025-01-16',
    dateISO: '2025-01-16',
    value: 11.6,
    lab: NORTHSIDE,
    refLow: 4.0,
    refHigh: 11.0,
    refLabel: '4.0–11.0 ×10⁹/L',
    file: '/documents/wbc-report-2025-01-16.png',
  }),
  makeResult('wbc', {
    id: 'wbc-2025-06-18',
    dateISO: '2025-06-18',
    value: 9.8,
    lab: BAY,
    refLow: 3.5,
    refHigh: 10.5,
    refLabel: '3.5–10.5 ×10⁹/L',
    file: '/documents/wbc-report-2025-06-18.png',
    originalValue: '9,800',
    originalUnit: 'cells/µL',
    note: `${bayNote} The original report printed this result as 9,800 cells/µL; it is shown here in ×10⁹/L.`,
  }),
  makeResult('wbc', {
    id: 'wbc-2026-10-21',
    dateISO: '2026-10-21',
    value: 10.9,
    lab: BAY,
    refLow: 3.5,
    refHigh: 10.5,
    refLabel: '3.5–10.5 ×10⁹/L',
    file: '/documents/wbc-report-2026-10-21.png',
    note: bayNote,
  }),
  makeResult('wbc', {
    id: 'wbc-2026-11-28',
    dateISO: '2026-11-28',
    value: 8.4,
    lab: NORTHSIDE,
    refLow: 4.0,
    refHigh: 11.0,
    refLabel: '4.0–11.0 ×10⁹/L',
    file: '/documents/wbc-report-2026-11-28.png',
    confirmed: false,
    note: 'Read from the uploaded lab report. Confirm it before it joins the chart.',
  }),
]

const PANEL_FILE = '/documents/panel-report-2026-09-15.png'
const PANEL_DATE = '2026-09-15'

/** One general panel report covers the remaining parameters found in uploaded reports. */
export const PANEL_SAMPLE_RESULTS: LabResult[] = [
  makeResult('hemoglobin', {
    id: 'hemoglobin-2026-09-15',
    dateISO: PANEL_DATE,
    value: 126,
    lab: NORTHSIDE,
    refLow: 120,
    refHigh: 160,
    refLabel: '120–160 g/L',
    file: PANEL_FILE,
  }),
  makeResult('platelets', {
    id: 'platelets-2026-09-15',
    dateISO: PANEL_DATE,
    value: 248,
    lab: NORTHSIDE,
    refLow: 150,
    refHigh: 400,
    refLabel: '150–400 ×10⁹/L',
    file: PANEL_FILE,
  }),
  makeResult('fasting-glucose', {
    id: 'fasting-glucose-2026-09-15',
    dateISO: PANEL_DATE,
    value: 6.1,
    lab: NORTHSIDE,
    refLow: 3.9,
    refHigh: 5.6,
    refLabel: '3.9–5.6 mmol/L',
    file: PANEL_FILE,
  }),
  makeResult('hdl', {
    id: 'hdl-2026-09-15',
    dateISO: PANEL_DATE,
    value: 1.2,
    lab: NORTHSIDE,
    refLow: 1.0,
    refLabel: 'Above 1.0 mmol/L',
    file: PANEL_FILE,
  }),
  makeResult('triglycerides', {
    id: 'triglycerides-2026-09-15',
    dateISO: PANEL_DATE,
    value: 1.5,
    lab: NORTHSIDE,
    refHigh: 1.7,
    refLabel: 'Below 1.7 mmol/L',
    file: PANEL_FILE,
  }),
  makeResult('creatinine', {
    id: 'creatinine-2026-09-15',
    dateISO: PANEL_DATE,
    value: 68,
    lab: NORTHSIDE,
    refLow: 45,
    refHigh: 90,
    refLabel: '45–90 µmol/L',
    file: PANEL_FILE,
  }),
  makeResult('egfr', {
    id: 'egfr-2026-09-15',
    dateISO: PANEL_DATE,
    value: 88,
    lab: NORTHSIDE,
    refLow: 60,
    refLabel: 'Above 60 mL/min/1.73 m²',
    file: PANEL_FILE,
  }),
  makeResult('alt', {
    id: 'alt-2026-09-15',
    dateISO: PANEL_DATE,
    value: 24,
    lab: NORTHSIDE,
    refHigh: 35,
    refLabel: 'Below 35 U/L',
    file: PANEL_FILE,
  }),
  makeResult('ast', {
    id: 'ast-2026-09-15',
    dateISO: PANEL_DATE,
    value: 21,
    lab: NORTHSIDE,
    refHigh: 35,
    refLabel: 'Below 35 U/L',
    file: PANEL_FILE,
  }),
  makeResult('tsh', {
    id: 'tsh-2026-09-15',
    dateISO: PANEL_DATE,
    value: 2.1,
    lab: NORTHSIDE,
    refLow: 0.4,
    refHigh: 4.0,
    refLabel: '0.4–4.0 mU/L',
    file: PANEL_FILE,
  }),
  makeResult('vitamin-d', {
    id: 'vitamin-d-2026-09-15',
    dateISO: PANEL_DATE,
    value: 58,
    lab: NORTHSIDE,
    refLow: 50,
    refHigh: 150,
    refLabel: '50–150 nmol/L',
    file: PANEL_FILE,
  }),
  makeResult('vitamin-b12', {
    id: 'vitamin-b12-2026-09-15',
    dateISO: PANEL_DATE,
    value: 310,
    lab: NORTHSIDE,
    refLow: 150,
    refHigh: 600,
    refLabel: '150–600 pmol/L',
    file: PANEL_FILE,
  }),
]

export const PARAMETER_SAMPLE_RESULTS: LabResult[] = [...WBC_SAMPLE_RESULTS, ...PANEL_SAMPLE_RESULTS]

export function resultsForParameter(results: LabResult[], parameterId: string) {
  return results
    .filter((result) => result.parameterId === parameterId)
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO))
}

export function confirmedResults(results: LabResult[], parameterId: string) {
  return resultsForParameter(results, parameterId).filter(isConfirmed)
}

export function countParameterResults(results: LabResult[], parameterId: string) {
  return results.reduce((count, result) => (result.parameterId === parameterId ? count + 1 : count), 0)
}

export function matchesParameterSearch(parameter: ParameterDef, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  const haystack = [parameter.name, parameter.id.replace(/-/g, ' '), ...parameter.aliases]
  return haystack.some((text) => text.toLowerCase().includes(needle))
}

export function groupedParameterSearch(results: LabResult[], query: string) {
  const groups: { group: ParameterGroup; items: { parameter: ParameterDef; count: number }[] }[] = []
  for (const group of PARAMETER_GROUPS) {
    const items = PARAMETERS.filter((parameter) => parameter.group === group && matchesParameterSearch(parameter, query))
      .map((parameter) => ({ parameter, count: countParameterResults(results, parameter.id) }))
      .filter((item) => item.count > 0)
    if (items.length > 0) groups.push({ group, items })
  }
  return groups
}

export function formatSignedChange(diff: number, decimals: number) {
  const rounded = Number(Math.abs(diff).toFixed(decimals))
  return rounded === 0 ? 'no change' : `${rounded.toFixed(decimals)} ${diff > 0 ? 'higher' : 'lower'}`
}
