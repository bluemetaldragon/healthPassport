import { ArrowDown, ArrowUp, Check, Clock, type LucideIcon } from 'lucide-react'
import { StatusPill, type StatusTone } from '@/components/status-pill'
import type { LabResult } from '@/lib/health-data'

export interface ResultStatus {
  label: string
  tone: StatusTone
  icon: LucideIcon
}

export function statusForResult(result: LabResult): ResultStatus {
  if (result.confirmed === false) {
    return { label: 'Waiting for you to confirm', tone: 'caution', icon: Clock }
  }
  if (result.flag === 'above') return { label: 'Above range', tone: 'danger', icon: ArrowUp }
  if (result.flag === 'below') return { label: 'Below range', tone: 'danger', icon: ArrowDown }
  return { label: 'Within range', tone: 'ok', icon: Check }
}

export function ResultStatusPill({ result, size = 'sm' }: { result: LabResult; size?: 'sm' | 'md' }) {
  const status = statusForResult(result)
  return (
    <StatusPill tone={status.tone} icon={status.icon} size={size}>
      {status.label}
    </StatusPill>
  )
}

function decimalsFor(value: number) {
  const text = String(value)
  const index = text.indexOf('.')
  return index === -1 ? 0 : Math.min(2, text.length - index - 1)
}

export function formatResultText(result: Pick<LabResult, 'displayValue' | 'unit'>) {
  return result.unit === '%' ? `${result.displayValue}%` : `${result.displayValue} ${result.unit}`
}

export function changeSummary(latest: LabResult, previous: LabResult) {
  const diff = latest.value - previous.value
  const decimals = Math.max(decimalsFor(latest.value), decimalsFor(previous.value))
  const amount = Math.abs(diff).toFixed(decimals)
  if (Number(amount) === 0) {
    return { amount, direction: 'same' as const, readout: 'No change from the previous result' }
  }
  const direction = diff > 0 ? ('higher' as const) : ('lower' as const)
  return { amount, direction, readout: `${amount} ${direction} than the previous result` }
}

export function ResultValue({ result, className = '' }: { result: LabResult; className?: string }) {
  return (
    <span className={`font-display leading-none font-bold text-primary tabular-nums ${className}`}>
      {result.displayValue}
      <span className="ml-1.5 text-[0.52em] font-bold text-muted-foreground">{result.unit}</span>
    </span>
  )
}

const SPARK_W = 152
const SPARK_H = 50
const SPARK_PAD = 8

export function ParameterSparkline({ results, name }: { results: LabResult[]; name: string }) {
  const points = [...results].sort((a, b) => a.dateISO.localeCompare(b.dateISO))
  if (points.length < 2) return null

  const values = points.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const plotW = SPARK_W - SPARK_PAD * 2
  const plotH = SPARK_H - SPARK_PAD * 2

  const coords = points.map((point, index) => ({
    point,
    x: SPARK_PAD + (index * plotW) / (points.length - 1),
    y: SPARK_PAD + (1 - (point.value - min) / span) * plotH,
  }))

  return (
    <svg
      viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
      role="img"
      aria-label={`Trend for ${name}: ${values.map((value, index) => `${value} on ${points[index].dateLabel}`).join(', ')}`}
      className="h-[50px] w-[152px] flex-none overflow-visible"
    >
      <polyline
        points={coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coords.map(({ point, x, y }) =>
        point.flag === 'within' ? (
          <circle key={point.id} cx={x} cy={y} r={4.2} fill="var(--primary)" stroke="var(--card)" strokeWidth="1.5" />
        ) : (
          <rect
            key={point.id}
            x={x - 4.6}
            y={y - 4.6}
            width="9.2"
            height="9.2"
            transform={`rotate(45 ${x} ${y})`}
            fill="var(--destructive)"
            stroke="var(--card)"
            strokeWidth="1.5"
          />
        ),
      )}
    </svg>
  )
}
