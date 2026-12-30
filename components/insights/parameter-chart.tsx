'use client'

import { useId } from 'react'
import type { LabResult } from '@/lib/health-data'

interface ParameterChartProps {
  results: LabResult[]
  parameterName: string
  unit: string
  onOpenReport: (result: LabResult) => void
}

const WIDTH = 420
const HEIGHT = 330
const MARGIN = { top: 40, right: 26, bottom: 78, left: 58 }

function niceTicks(min: number, max: number, count = 4) {
  const span = max - min || 1
  const rawStep = span / count
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const normalized = rawStep / magnitude
  const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let value = start; value <= end + step / 2; value += step) {
    ticks.push(Number(value.toFixed(6)))
  }
  const decimals = step < 0.1 ? 2 : step < 1 ? 1 : 0
  return { ticks, start, end, decimals }
}

function splitShortDate(shortDate: string) {
  const [month, year] = shortDate.split(' ')
  return { month: month ?? shortDate, year: year ?? '' }
}

export function ParameterChart({ results, parameterName, unit, onOpenReport }: ParameterChartProps) {
  const titleId = useId()
  const descriptionId = useId()

  const points = [...results].sort((a, b) => a.dateISO.localeCompare(b.dateISO))
  if (points.length < 2) return null

  const values = points.map((point) => point.value)
  const first = points[0]
  const sameRange = points.every((point) => point.refLow === first.refLow && point.refHigh === first.refHigh)

  const domainValues = [...values]
  if (sameRange) {
    if (first.refLow !== undefined) domainValues.push(first.refLow)
    if (first.refHigh !== undefined) domainValues.push(first.refHigh)
  }
  const rawMin = Math.min(...domainValues)
  const rawMax = Math.max(...domainValues)
  const spread = rawMax - rawMin || Math.max(1, Math.abs(rawMax) * 0.2)
  const { ticks, start: yMin, end: yMax, decimals } = niceTicks(rawMin - spread * 0.15, rawMax + spread * 0.15)

  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const xFor = (index: number) => MARGIN.left + (index * plotWidth) / (points.length - 1)
  const yFor = (value: number) => MARGIN.top + (1 - (value - yMin) / (yMax - yMin)) * plotHeight

  const coords = points.map((point, index) => ({
    point,
    x: xFor(index),
    y: yFor(point.value),
  }))

  const linePoints = coords.map((coord) => `${coord.x.toFixed(1)},${coord.y.toFixed(1)}`).join(' ')

  const showBand = sameRange && (first.refLow !== undefined || first.refHigh !== undefined)
  const bandTop = showBand ? yFor(first.refHigh ?? yMax) : 0
  const bandBottom = showBand ? yFor(first.refLow ?? yMin) : 0

  const outOfRange = points.filter((point) => point.flag !== 'within')
  const aboveCount = points.filter((point) => point.flag === 'above').length
  const belowCount = points.filter((point) => point.flag === 'below').length
  const latest = coords[coords.length - 1]
  const description = [
    `Line chart of ${points.length} confirmed ${parameterName} results from ${points[0].dateLabel} to ${latest.point.dateLabel}, in ${unit}.`,
    aboveCount > 0 || belowCount > 0
      ? `${aboveCount + belowCount} of ${points.length} results are outside the reference range from the laboratory that ran the test; they are drawn as diamonds and labelled Above or Below.`
      : `All ${points.length} results are within the reference range from the laboratory that ran the test and are drawn as circles.`,
    `The latest result is ${latest.point.displayValue} ${unit} on ${latest.point.dateLabel}. Tap a point to open its original report.`,
  ].join(' ')

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="h-auto w-full max-w-[640px] overflow-visible"
    >
      <title id={titleId}>{`${parameterName} results over time`}</title>
      <desc id={descriptionId}>{description}</desc>

      {showBand ? (
        <>
          <rect
            x={MARGIN.left}
            y={bandTop}
            width={plotWidth}
            height={Math.max(0, bandBottom - bandTop)}
            fill="var(--card)"
            stroke="var(--border)"
            strokeWidth="1.5"
            rx={6}
          />
          <text x={MARGIN.left + 8} y={bandTop + 20} fontSize="15" fontWeight="700" fill="var(--primary)">
            Lab reference range
          </text>
        </>
      ) : null}

      {ticks.map((tick) => {
        const y = yFor(tick)
        return (
          <g key={tick}>
            <line
              x1={MARGIN.left}
              x2={WIDTH - MARGIN.right}
              y1={y}
              y2={y}
              stroke="var(--border)"
              strokeWidth="1.5"
              strokeDasharray="3 6"
              opacity="0.9"
            />
            <text
              x={MARGIN.left - 10}
              y={y + 5}
              textAnchor="end"
              fontSize="16"
              fontWeight="600"
              fill="var(--muted-foreground)"
              className="tabular-nums"
            >
              {tick.toFixed(decimals)}
            </text>
          </g>
        )
      })}
      <text
        x={MARGIN.left - 10}
        y={MARGIN.top - 16}
        textAnchor="end"
        fontSize="15"
        fontWeight="700"
        fill="var(--muted-foreground)"
      >
        {unit}
      </text>

      <polyline
        points={linePoints}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {coords.map(({ point, x, y }, index) => {
        const isOut = point.flag !== 'within'
        const isLatest = index === coords.length - 1
        const word = point.flag === 'above' ? 'Above' : point.flag === 'below' ? 'Below' : ''
        const interactive = Boolean(point.file)
        const handleOpen = () => {
          if (interactive) onOpenReport(point)
        }
        const label = interactive
          ? `Open original report. ${parameterName} ${point.displayValue} ${unit} on ${point.dateLabel}, ${point.lab}, ${word ? `${word} range` : 'within range'}.`
          : `${parameterName} ${point.displayValue} ${unit} on ${point.dateLabel}, ${word ? `${word} range` : 'within range'}. No original report attached.`
        const hitTop = isOut && word ? y - 36 : y - 20
        const hitHeight = isOut && word ? 54 : 40

        return (
          <g
            key={point.id}
            role={interactive ? 'button' : 'img'}
            tabIndex={interactive ? 0 : undefined}
            aria-label={label}
            onClick={handleOpen}
            onKeyDown={(event) => {
              if (!interactive) return
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                handleOpen()
              }
            }}
            className={
              interactive
                ? 'cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent'
                : undefined
            }
          >
            <rect x={x - 20} y={hitTop} width={40} height={hitHeight} rx={12} fill="transparent" />
            {isLatest ? (
              <circle
                cx={x}
                cy={y}
                r={14}
                fill={isOut ? 'var(--destructive)' : 'var(--primary)'}
                opacity={0.16}
              />
            ) : null}
            {isOut ? (
              <rect
                x={x - 7}
                y={y - 7}
                width={14}
                height={14}
                transform={`rotate(45 ${x} ${y})`}
                fill="var(--destructive)"
                stroke="var(--background)"
                strokeWidth="2"
              />
            ) : (
              <circle
                cx={x}
                cy={y}
                r={7}
                fill="var(--primary)"
                stroke="var(--background)"
                strokeWidth="2"
              />
            )}
            {isOut && word ? (
              <text
                x={x}
                y={y - 17}
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill="var(--destructive)"
              >
                {word}
              </text>
            ) : null}
          </g>
        )
      })}

      {coords.map(({ point, x }, index) => {
        const isLatest = index === coords.length - 1
        const { month, year } = splitShortDate(point.shortDate)
        return (
          <g key={`axis-${point.id}`} aria-hidden="true">
            <text
              x={x}
              y={HEIGHT - MARGIN.bottom + 26}
              textAnchor="middle"
              fontSize="16"
              fontWeight={isLatest ? '700' : '600'}
              fill={isLatest ? 'var(--foreground)' : 'var(--muted-foreground)'}
            >
              {month}
            </text>
            <text
              x={x}
              y={HEIGHT - MARGIN.bottom + 47}
              textAnchor="middle"
              fontSize="16"
              fontWeight={isLatest ? '700' : '600'}
              fill={isLatest ? 'var(--foreground)' : 'var(--muted-foreground)'}
            >
              {year}
            </text>
            {point.originalValue && point.originalUnit ? (
              <text
                x={x}
                y={HEIGHT - MARGIN.bottom + 66}
                textAnchor="middle"
                fontSize="14"
                fontWeight="600"
                fill="var(--muted-foreground)"
              >
                converted
              </text>
            ) : null}
          </g>
        )
      })}

      {outOfRange.length === 0 ? null : (
        <text x={WIDTH - MARGIN.right} y={MARGIN.top - 16} textAnchor="end" fontSize="15" fontWeight="600" fill="var(--muted-foreground)">
          {outOfRange.length} outside range
        </text>
      )}
    </svg>
  )
}
