import { dateNumber, isDate, weekday } from './dates.ts'

export const catalog = {
  'bench-press': 'chest',
  'incline-press': 'chest',
  'chest-fly': 'chest',
  'push-up': 'chest',
  'pull-up': 'back',
  'lat-pulldown': 'back',
  'barbell-row': 'back',
  'seated-row': 'back',
  'deadlift': 'back',
  'squat': 'legs',
  'leg-press': 'legs',
  'romanian-deadlift': 'legs',
  'leg-curl': 'legs',
  'calf-raise': 'legs',
  'overhead-press': 'shoulders',
  'lateral-raise': 'shoulders',
  'biceps-curl': 'arms',
  'triceps-pushdown': 'arms',
  'crunch': 'abs',
} as const

export type ExerciseId = keyof typeof catalog
export const exerciseIds = Object.keys(catalog) as ExerciseId[]
export const maxSets = 100
export const maxWeight = 9999.999

export interface ExerciseEntry {
  id: ExerciseId
  weights: number[]
}

export interface Session {
  date: string
  exercises: ExerciseEntry[]
}

export interface Journal {
  version: 1
  plans: Partial<Record<number, ExerciseId[]>>
  workouts: Partial<Record<string, ExerciseEntry[]>>
}

export function emptyJournal(): Journal {
  return { version: 1, plans: {}, workouts: {} }
}

function isWeight(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= maxWeight
    && Number(value.toFixed(3)) === value
}

export function parseWeight(input: string) {
  const clean = input.trim()
  if (!/^\d+(?:[.,]\d+)?$/.test(clean)) return null
  const weight = Number(clean.replace(',', '.'))
  return isWeight(weight) ? weight : null
}

export function updateWeight(weights: string[], index: number, input: string) {
  weights[index] = input
  if (parseWeight(input) !== null) weights.fill(input, index + 1)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isExerciseId(value: unknown): value is ExerciseId {
  return typeof value === 'string' && Object.hasOwn(catalog, value)
}

function isEntry(value: unknown): value is ExerciseEntry {
  return isObject(value) && isExerciseId(value.id)
    && Array.isArray(value.weights) && value.weights.length <= maxSets && value.weights.every(isWeight)
}

function unique(items: unknown[]) {
  return items.length === new Set(items).size
}

export function parseJournal(raw: string): Journal {
  const data: unknown = JSON.parse(raw)
  if (!isObject(data) || data.version !== 1 || !isObject(data.plans) || !isObject(data.workouts)) {
    throw new Error('Unsupported Gymetrix data format.')
  }

  const journal = emptyJournal()
  for (const [day, plan] of Object.entries(data.plans)) {
    if (!/^[0-6]$/.test(day) || !Array.isArray(plan) || !plan.every(isExerciseId) || !unique(plan)) {
      throw new Error('Invalid workout plan.')
    }
    journal.plans[Number(day)] = plan
  }
  for (const [date, entries] of Object.entries(data.workouts)) {
    if (!isDate(date) || !Array.isArray(entries) || !entries.every(isEntry)
      || !unique(entries.map(entry => entry.id)) || !entries.some(entry => entry.weights.length)) {
      throw new Error('Invalid workout entry.')
    }
    journal.workouts[date] = entries
  }
  return journal
}

export function listSessions(journal: Journal, day?: number): Session[] {
  return Object.keys(journal.workouts)
    .sort().reverse()
    .flatMap(date => {
      const exercises = journal.workouts[date]?.filter(exercise => exercise.weights.length)
      return exercises?.length && (day === undefined || weekday(date) === day)
        ? [{ date, exercises }]
        : []
    })
}

export function chartSeries(sessions: Session[]) {
  const series = new Map<ExerciseId, { x: number; y: number; date: string; weights: number[] }[]>()
  for (const { date, exercises } of sessions) {
    for (const { id, weights } of exercises) {
      const points = series.get(id) ?? []
      points.push({ x: dateNumber(date), y: Math.max(...weights), date, weights })
      series.set(id, points)
    }
  }

  for (const points of series.values()) points.sort((a, b) => a.x - b.x)
  return series
}
