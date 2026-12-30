'use client'

import { useId } from 'react'
import type { LabResult } from '@/lib/health-data'

interface Hba1cChartProps {
  results: LabResult[]
}

const WIDTH = 360
const HEIGHT = 300
const MARGIN = { top: 30, right: 16, bottom: 64, left: 52 }
const REF_LOW = 4
const REF_HIGH = 5.6

function splitShortDate(shortDate: string) {
  const [month, year] = shortDate.split(' ')
  return { month: month ?? shortDate, year: year ?? '' }
}

export function Hba1cChart({ results }: Hba1cChartProps) {
  const titleId = useId()
  const descriptionId = useId()

  const points = [...results].sort((a, b) => a.dateISO.localeCompare(b.dateISO))
  if (points.length < 2) return null

  const values = points.map((p) => p.value)
  const yMin = Math.min(REF_LOW, Math.floor(Math.min(...values) - 0.4))
  const yMax = Math.max(9, Math.ceil(Math.max(...values) + 0.5))
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom

  const xFor = (index: number) =>
    points.length === 1
      ? MARGIN.left + plotWidth / 2
      : MARGIN.left + (index * plotWidth) / (points.length - 1)
  const yFor = (value: number) => MARGIN.top + (1 - (value - yMin) / (yMax - yMin)) * plotHeight

  const coords = points.map((point, index) => ({
    ...point,
    x: xFor(index),
    y: yFor(point.value),
  }))

  const linePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')
  const bandTop = yFor(REF_HIGH)
  const bandBottom = yFor(REF_LOW)

  const ticks: number[] = []
  for (let v = Math.ceil(yMin); v <= Math.floor(yMax); v += 1) ticks.push(v)

  const aboveCount = points.filter((p) => p.flag === 'above').length
  const latest = coords[coords.length - 1]
  const description = `Line chart of ${points.length} HbA1c results from ${points[0].dateLabel} to ${latest.dateLabel}. ${aboveCount} of ${points.length} results are above the lab reference range of 4.0 to 5.6 percent. Above-range results are drawn as diamonds, within-range results as circles. The latest result is ${latest.displayValue} percent on ${latest.dateLabel}.`

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="h-auto w-full max-w-[640px] overflow-visible"
    >
      <title id={titleId}>HbA1c results over time</title>
      <desc id={descriptionId}>{description}</desc>

      {/* Lab reference range band */}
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
      <text
        x={MARGIN.left + 8}
        y={bandTop + 21}
        fontSize="19"
        fontWeight="700"
        fill="var(--primary)"
      >
        Lab reference range
      </text>

      {/* Horizontal grid + y labels */}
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
              strokeDasharray={tick >= REF_LOW && tick <= REF_HIGH ? undefined : '3 6'}
              opacity={tick >= REF_LOW && tick <= REF_HIGH ? 0 : 0.9}
            />
            <text
              x={MARGIN.left - 10}
              y={y + 6}
              textAnchor="end"
              fontSize="19"
              fontWeight="600"
              fill="var(--muted-foreground)"
              className="tabular-nums"
            >
              {tick}
            </text>
          </g>
        )
      })}
      <text x={MARGIN.left - 10} y={MARGIN.top - 10} textAnchor="end" fontSize="19" fontWeight="700" fill="var(--muted-foreground)">
        %
      </text>

      {/* Line */}
      <polyline
        points={linePoints}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Points: diamonds for above range, circles for within range */}
      {coords.map((point, index) => {
        const isAbove = point.flag === 'above'
        const isLatest = index === coords.length - 1
        const { month, year } = splitShortDate(point.shortDate)
        return (
          <g key={point.id}>
            {isLatest ? (
              <circle cx={point.x} cy={point.y} r={13} fill={isAbove ? 'var(--destructive)' : 'var(--primary)'} opacity={0.16} />
            ) : null}
            {isAbove ? (
              <rect
                x={point.x - 6.5}
                y={point.y - 6.5}
                width={13}
                height={13}
                transform={`rotate(45 ${point.x} ${point.y})`}
                fill="var(--destructive)"
                stroke="var(--background)"
                strokeWidth="2"
              />
            ) : (
              <circle
                cx={point.x}
                cy={point.y}
                r={6.5}
                fill="var(--primary)"
                stroke="var(--background)"
                strokeWidth="2"
              />
            )}
            <text
              x={point.x}
              y={HEIGHT - MARGIN.bottom + 26}
              textAnchor="middle"
              fontSize="19"
              fontWeight={isLatest ? '700' : '600'}
              fill={isLatest ? 'var(--foreground)' : 'var(--muted-foreground)'}
            >
              {month}
            </text>
            <text
              x={point.x}
              y={HEIGHT - MARGIN.bottom + 48}
              textAnchor="middle"
              fontSize="19"
              fontWeight={isLatest ? '700' : '600'}
              fill={isLatest ? 'var(--foreground)' : 'var(--muted-foreground)'}
            >
              {year}
            </text>
          </g>
        )
      })}

      {/* Latest value callout */}
      <g
        transform={`translate(${Math.min(Math.max(latest.x - 34, MARGIN.left), WIDTH - MARGIN.right - 68)}, ${Math.max(latest.y - 44, 0)})`}
      >
        <rect width="68" height="30" rx="15" fill="var(--primary)" />
        <text x="34" y="21" textAnchor="middle" fontSize="19" fontWeight="700" fill="var(--primary-foreground)">
          {latest.displayValue}%
        </text>
      </g>
    </svg>
  )
}
