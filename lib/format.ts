export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function formatCountdown(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    hours,
    minutes,
    seconds,
    short: hours > 0 ? `${hours} h ${minutes} m` : `${minutes} m ${seconds} s`,
    clock: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
  }
}

export function formatNowLabel(date = new Date()) {
  const day = String(date.getDate()).padStart(2, '0')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${day} ${months[date.getMonth()]} ${date.getFullYear()}, ${hours}:${minutes}`
}

export function formatDateLabel(date: Date) {
  const day = String(date.getDate()).padStart(2, '0')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`
}

export function formatTimeLabel(date: Date) {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

const MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
}

export function parseDisplayDate(input: string): { dateISO: string; dateLabel: string; shortDate: string } | null {
  const match = input.trim().match(/^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/)
  if (!match) return null
  const day = Number(match[1])
  const monthIndex = MONTHS[match[2].slice(0, 3).toLowerCase()]
  const year = Number(match[3])
  if (Number.isNaN(day) || monthIndex === undefined || day < 1 || day > 31) return null
  const date = new Date(Date.UTC(year, monthIndex, day))
  if (date.getUTCMonth() !== monthIndex || date.getUTCDate() !== day) return null
  const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][monthIndex]
  const monNum = String(monthIndex + 1).padStart(2, '0')
  const dayNum = String(day).padStart(2, '0')
  return {
    dateISO: `${year}-${monNum}-${dayNum}`,
    dateLabel: `${dayNum} ${monthShort} ${year}`,
    shortDate: `${monthShort} ’${String(year).slice(-2)}`,
  }
}

export function parseNumeric(input: string): number | null {
  const match = input.replace(',', '.').match(/-?\d+(\.\d+)?/)
  if (!match) return null
  const value = Number(match[0])
  return Number.isFinite(value) ? value : null
}
