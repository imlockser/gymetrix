const dayMs = 86_400_000

export function todayDate() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function dateNumber(date: string) {
  return Date.parse(date) / dayMs
}

export function dateFromNumber(day: number) {
  return new Date(day * dayMs)
}

export function shiftDate(date: string, days: number) {
  return dateFromNumber(dateNumber(date) + days).toISOString().slice(0, 10)
}

export function weekday(date: string) {
  return (new Date(date).getUTCDay() + 6) % 7
}

export function mondayOf(date: string) {
  return shiftDate(date, -weekday(date))
}

