import type { Category, Medicine } from './health-data'

export type RecordLang = 'en' | 'ja' | 'es'

export const RECORD_LANGUAGES: { code: RecordLang; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
  { code: 'es', label: 'Spanish', native: 'Español' },
]

export type FileLabelKey =
  | 'labReport'
  | 'prescription'
  | 'procedureReport'
  | 'immunisationRecord'
  | 'travelInsurance'

export interface RecordCopy {
  sharedRecord: string
  title: string
  languageLabel: string
  readOnly: string
  codeValidFor: string
  readOnlyNote: string
  hiddenTitle: (count: number) => string
  hiddenBody: string
  summaryEyebrow: string
  summaryTitle: string
  dob: string
  age: string
  bloodGroup: string
  allergies: string
  severeAllergy: string
  otherAllergies: string
  noneKnown: string
  conditions: string
  since: string
  implants: string
  placed: string
  medicines: string
  brand: string
  directions: string
  reason: string
  contact: string
  insurance: string
  policy: string
  line24: string
  coverage: string
  originalWording: string
  originalLabel: string
  timelineTitle: string
  timelineSubtitle: string
  filesTitle: string
  filesSubtitle: string
  categories: Record<Category, string>
  type2: string
  cad: string
  managedByDiabetes: string
  managedByCad: string
  anaphylaxis: string
  implantName: string
  implantDesc: string
  medDirections: Record<Medicine['id'], string>
  medReasons: Record<Medicine['id'], string>
  partner: string
  hba1cResult: string
  ldlResult: string
  aboveRange: string
  belowRange: string
  withinRange: string
  waitingConfirm: string
  unconfirmed: string
  confirmed: string
  imageOnly: string
  entryTitles: Record<string, string>
  fileLabels: Record<FileLabelKey, string>
  footerNote: string
}

const en: RecordCopy = {
  sharedRecord: 'Shared record',
  title: 'Maya Chen’s health record',
  languageLabel: 'Language',
  readOnly: 'Read only',
  codeValidFor: 'Code valid for',
  readOnlyNote: 'Read-only: you cannot change this record.',
  hiddenTitle: (count) => `${count} ${count === 1 ? 'item' : 'items'} hidden by Maya`,
  hiddenBody: 'Hidden items are left out even when the record is opened with a code.',
  summaryEyebrow: 'One-page summary',
  summaryTitle: 'Health summary',
  dob: 'Date of birth',
  age: 'Age',
  bloodGroup: 'Blood group',
  allergies: 'Allergies',
  severeAllergy: 'Severe allergy',
  otherAllergies: 'Other allergies',
  noneKnown: 'None known',
  conditions: 'Key conditions',
  since: 'Since',
  implants: 'implants',
  placed: 'Placed',
  medicines: 'Current medicines',
  brand: 'Brand',
  directions: 'Directions',
  reason: 'Reason',
  contact: 'Emergency contact',
  insurance: 'Insurance',
  policy: 'Policy',
  line24: '24-hour line',
  coverage: 'Emergency treatment, evacuation and repatriation worldwide.',
  originalWording: 'Original wording (English)',
  originalLabel: 'Original',
  timelineTitle: 'Timeline',
  timelineSubtitle: 'Newest first · all entries except items hidden by Maya',
  filesTitle: 'Files',
  filesSubtitle: 'Tap any file to open it full screen',
  categories: {
    result: 'Result',
    visit: 'Visit',
    prescription: 'Prescription',
    scan: 'Scan',
    vaccine: 'Vaccine',
    trip: 'Trip',
  },
  type2: 'Type 2 diabetes',
  cad: 'Coronary artery disease',
  managedByDiabetes: 'Managed by Dr Elena Vasquez at Northside Diabetes & Primary Care.',
  managedByCad: 'One drug-eluting stent in the left anterior descending (LAD) artery, placed at Bay Heart Institute.',
  anaphylaxis: 'Anaphylaxis — throat swelling and difficulty breathing',
  implantName: 'Coronary stent',
  implantDesc: 'Drug-eluting stent in the left anterior descending (LAD) artery.',
  medDirections: {
    metformin: 'One tablet twice daily with meals',
    atorvastatin: 'One tablet once daily at bedtime',
    clopidogrel: 'One tablet once daily',
  },
  medReasons: {
    metformin: 'Type 2 diabetes',
    atorvastatin: 'Cholesterol lowering after a coronary stent',
    clopidogrel: 'Clot prevention after a coronary stent',
  },
  partner: 'Partner',
  hba1cResult: 'HbA1c result',
  ldlResult: 'LDL cholesterol result',
  aboveRange: 'Above range',
  belowRange: 'Below range',
  withinRange: 'Within range',
  waitingConfirm: 'Waiting for you to confirm',
  unconfirmed: 'Unconfirmed',
  confirmed: 'Confirmed',
  imageOnly: 'Image only',
  entryTitles: {
    'visit-2026-11-12': 'Annual diabetes review',
    'visit-2023-11-14': 'Coronary angiogram and stent',
    'scan-angiogram-2023': 'Coronary angiogram & stent',
    'rx-metformin-renewal': 'Prescription — Metformin renewal',
    'rx-clopidogrel-2023': 'Prescription — Clopidogrel',
    'rx-atorvastatin-2023': 'Prescription — Atorvastatin',
    'rx-tokyo-handwritten': 'Prescription — handwritten, Tokyo',
    'vaccine-flu-2025': 'Influenza vaccine',
    'vaccine-covid-2025': 'COVID-19 booster',
    'trip-japan-2025': 'Trip to Japan',
  },
  fileLabels: {
    labReport: 'Lab report',
    prescription: 'Prescription',
    procedureReport: 'Procedure report',
    immunisationRecord: 'Immunisation record',
    travelInsurance: 'Travel insurance',
  },
  footerNote:
    'Shared by Maya Chen from Health Passport. This copy is read-only and stops being available when the access code expires or is cancelled.',
}

const ja: RecordCopy = {
  sharedRecord: '共有された記録',
  title: 'Maya Chen さんの医療記録',
  languageLabel: '言語',
  readOnly: '閲覧のみ',
  codeValidFor: 'コードの有効時間',
  readOnlyNote: '閲覧のみ：この記録は変更できません。',
  hiddenTitle: (count) => `Maya さんにより${count}件の項目が非表示です`,
  hiddenBody: '非表示の項目は、コードで記録を開いた場合でも表示されません。',
  summaryEyebrow: '1ページ要約',
  summaryTitle: '健康サマリー',
  dob: '生年月日',
  age: '年齢',
  bloodGroup: '血液型',
  allergies: 'アレルギー',
  severeAllergy: '重度のアレルギー',
  otherAllergies: 'その他のアレルギー',
  noneKnown: 'なし（確認済み）',
  conditions: '主な疾患',
  since: '診断',
  implants: '体内インプラント',
  placed: '留置日',
  medicines: '現在の薬',
  brand: 'ブランド',
  directions: '服用方法',
  reason: '理由',
  contact: '緊急連絡先',
  insurance: '保険',
  policy: '保険証券番号',
  line24: '24時間窓口',
  coverage: '世界中での緊急治療、搬送、本国送還を補償。',
  originalWording: '原文（英語）',
  originalLabel: '原文',
  timelineTitle: '年表',
  timelineSubtitle: '新しい順 · Maya さんが非表示にした項目を除くすべての記録',
  filesTitle: 'ファイル',
  filesSubtitle: 'タップすると全画面で開きます',
  categories: {
    result: '検査結果',
    visit: '診察',
    prescription: '処方箋',
    scan: '画像検査',
    vaccine: 'ワクチン',
    trip: '旅行',
  },
  type2: '2型糖尿病',
  cad: '冠動脈疾患',
  managedByDiabetes: 'Elena Vasquez 医師（Northside Diabetes & Primary Care）が担当。',
  managedByCad: '薬剤溶出ステント1本を左前下行枝（LAD）に留置（Bay Heart Institute）。',
  anaphylaxis: 'アナフィラキシー — 喉の腫れと呼吸困難',
  implantName: '冠動脈ステント',
  implantDesc: '左前下行枝（LAD）の薬剤溶出ステント。',
  medDirections: {
    metformin: '1回1錠、1日2回、食事と一緒に',
    atorvastatin: '就寝時に1日1回、1回1錠',
    clopidogrel: '1日1回、1回1錠',
  },
  medReasons: {
    metformin: '2型糖尿病',
    atorvastatin: '冠動脈ステント留置後のコレステロール低下',
    clopidogrel: '冠動脈ステント留置後の血栓予防',
  },
  partner: 'パートナー',
  hba1cResult: 'HbA1c 検査結果',
  ldlResult: 'LDL コレステロール検査結果',
  aboveRange: '基準範囲外（高値）',
  belowRange: '基準範囲外（低値）',
  withinRange: '基準範囲内',
  waitingConfirm: '確認待ち',
  unconfirmed: '未確認',
  confirmed: '確認済み',
  imageOnly: '画像のみ',
  entryTitles: {
    'visit-2026-11-12': '糖尿病の年次診察',
    'visit-2023-11-14': '冠動脈造影とステント',
    'scan-angiogram-2023': '冠動脈造影とステント',
    'rx-metformin-renewal': '処方箋 — Metformin の更新',
    'rx-clopidogrel-2023': '処方箋 — Clopidogrel',
    'rx-atorvastatin-2023': '処方箋 — Atorvastatin',
    'rx-tokyo-handwritten': '処方箋 — 手書き、東京',
    'vaccine-flu-2025': 'インフルエンザワクチン',
    'vaccine-covid-2025': 'COVID-19 追加接種',
    'trip-japan-2025': '日本への旅行',
  },
  fileLabels: {
    labReport: '検査レポート',
    prescription: '処方箋',
    procedureReport: '処置レポート',
    immunisationRecord: '予防接種記録',
    travelInsurance: '旅行保険',
  },
  footerNote:
    'Maya Chen が Health Passport から共有しています。この記録は閲覧のみで、アクセスコードの有効期限が切れるか取り消されると見られなくなります。',
}

const es: RecordCopy = {
  sharedRecord: 'Registro compartido',
  title: 'Historial médico de Maya Chen',
  languageLabel: 'Idioma',
  readOnly: 'Solo lectura',
  codeValidFor: 'Código válido durante',
  readOnlyNote: 'Solo lectura: no puede modificar este registro.',
  hiddenTitle: (count) => `${count} ${count === 1 ? 'elemento oculto' : 'elementos ocultos'} por Maya`,
  hiddenBody: 'Los elementos ocultos no se muestran aunque el registro se abra con un código.',
  summaryEyebrow: 'Resumen de una página',
  summaryTitle: 'Resumen de salud',
  dob: 'Fecha de nacimiento',
  age: 'Edad',
  bloodGroup: 'Grupo sanguíneo',
  allergies: 'Alergias',
  severeAllergy: 'Alergia grave',
  otherAllergies: 'Otras alergias',
  noneKnown: 'Ninguna conocida',
  conditions: 'Condiciones principales',
  since: 'Desde',
  implants: 'implantes',
  placed: 'Colocado',
  medicines: 'Medicamentos actuales',
  brand: 'Marca',
  directions: 'Pauta',
  reason: 'Motivo',
  contact: 'Contacto de emergencia',
  insurance: 'Seguro',
  policy: 'Póliza',
  line24: 'Línea 24 horas',
  coverage: 'Cobertura mundial de tratamiento de emergencia, evacuación y repatriación.',
  originalWording: 'Texto original (inglés)',
  originalLabel: 'Original',
  timelineTitle: 'Cronología',
  timelineSubtitle: 'Más reciente primero · todas las entradas salvo lo oculto por Maya',
  filesTitle: 'Archivos',
  filesSubtitle: 'Toque un archivo para abrirlo a pantalla completa',
  categories: {
    result: 'Resultado',
    visit: 'Visita',
    prescription: 'Receta',
    scan: 'Prueba de imagen',
    vaccine: 'Vacuna',
    trip: 'Viaje',
  },
  type2: 'Diabetes tipo 2',
  cad: 'Enfermedad arterial coronaria',
  managedByDiabetes: 'Atendida por la Dra. Elena Vasquez en Northside Diabetes & Primary Care.',
  managedByCad:
    'Un stent liberador de fármaco en la arteria descendente anterior izquierda (LAD), colocado en Bay Heart Institute.',
  anaphylaxis: 'Anafilaxia — hinchazón de garganta y dificultad para respirar',
  implantName: 'Stent coronario',
  implantDesc: 'Stent liberador de fármaco en la arteria descendente anterior izquierda (LAD).',
  medDirections: {
    metformin: '1 comprimido, dos veces al día, con las comidas',
    atorvastatin: '1 comprimido, una vez al día, al acostarse',
    clopidogrel: '1 comprimido, una vez al día',
  },
  medReasons: {
    metformin: 'Diabetes tipo 2',
    atorvastatin: 'Reducción del colesterol tras un stent coronario',
    clopidogrel: 'Prevención de coágulos tras un stent coronario',
  },
  partner: 'Pareja',
  hba1cResult: 'Resultado de HbA1c',
  ldlResult: 'Resultado de colesterol LDL',
  aboveRange: 'Fuera de rango (alto)',
  belowRange: 'Fuera de rango (bajo)',
  withinRange: 'Dentro de rango',
  waitingConfirm: 'Pendiente de confirmar',
  unconfirmed: 'Sin confirmar',
  confirmed: 'Confirmado',
  imageOnly: 'Solo imagen',
  entryTitles: {
    'visit-2026-11-12': 'Revisión anual de la diabetes',
    'visit-2023-11-14': 'Angiografía coronaria y stent',
    'scan-angiogram-2023': 'Angiografía coronaria y stent',
    'rx-metformin-renewal': 'Receta — renovación de Metformin',
    'rx-clopidogrel-2023': 'Receta — Clopidogrel',
    'rx-atorvastatin-2023': 'Receta — Atorvastatin',
    'rx-tokyo-handwritten': 'Receta — manuscrita, Tokio',
    'vaccine-flu-2025': 'Vacuna contra la gripe',
    'vaccine-covid-2025': 'Refuerzo de COVID-19',
    'trip-japan-2025': 'Viaje a Japón',
  },
  fileLabels: {
    labReport: 'Informe de laboratorio',
    prescription: 'Receta',
    procedureReport: 'Informe del procedimiento',
    immunisationRecord: 'Registro de vacunación',
    travelInsurance: 'Seguro de viaje',
  },
  footerNote:
    'Compartido por Maya Chen desde Health Passport. Esta copia es de solo lectura y deja de estar disponible cuando el código de acceso caduca o se cancela.',
}

export const RECORD_COPY: Record<RecordLang, RecordCopy> = { en, ja, es }

export function fileLabelKey(label: string): FileLabelKey | null {
  switch (label) {
    case 'Lab report':
      return 'labReport'
    case 'Prescription':
      return 'prescription'
    case 'Procedure report':
      return 'procedureReport'
    case 'Immunisation record':
      return 'immunisationRecord'
    case 'Travel insurance':
      return 'travelInsurance'
    default:
      return null
  }
}
