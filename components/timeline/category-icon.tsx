import { Activity, Pill, Plane, ScanLine, Stethoscope, Syringe, type LucideIcon } from 'lucide-react'
import type { Category } from '@/lib/health-data'

const ICONS: Record<Category, LucideIcon> = {
  result: Activity,
  visit: Stethoscope,
  prescription: Pill,
  scan: ScanLine,
  vaccine: Syringe,
  trip: Plane,
}

export function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  const Icon = ICONS[category]
  return <Icon className={className} aria-hidden="true" />
}
