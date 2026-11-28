import { ref, shallowRef } from 'vue'
import { todayDate } from './dates.ts'
import { emptyJournal, parseJournal, type ExerciseEntry, type ExerciseId, type Journal } from './journal.ts'

const storageKey = 'gymetrix:journal'
export const journal = shallowRef(emptyJournal())
export const storageError = ref(false)

type StorageErrorCode = 'storageWrite' | 'storageUpdate' | 'planConflict' | 'workoutConflict'

export class StorageError extends Error {
  readonly code: StorageErrorCode

  constructor(code: StorageErrorCode) {
    super(code)
    this.code = code
  }
}

function readJournal() {
  const raw = localStorage.getItem(storageKey)
  const current = raw === null ? emptyJournal() : parseJournal(raw)
  if (initializePlanStarts(current)) localStorage.setItem(storageKey, JSON.stringify(current))
  return current
}

function initializePlanStarts(current: Journal) {
  let migrated = false
  for (const [day, plan] of Object.entries(current.plans)) {
    if (plan?.length && !current.planStarts?.[Number(day)]) {
      current.planStarts ??= {}
      current.planStarts[Number(day)] = todayDate()
      migrated = true
    }
  }
  return migrated
}

function refresh() {
  try {
    journal.value = readJournal()
    storageError.value = false
  } catch {
    storageError.value = true
  }
}

refresh()

window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) refresh()
})

function writeJournal(next: Journal) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next))
  } catch {
    throw new StorageError('storageWrite')
  }
  journal.value = next
  storageError.value = false
}

function updateJournal(edit: (current: Journal) => void) {
  let current: Journal
  try {
    current = readJournal()
  } catch {
    refresh()
    throw new StorageError('storageUpdate')
  }
  edit(current)
  writeJournal(current)
}

export function savePlan(day: number, plan: ExerciseId[], previous: ExerciseId[]) {
  updateJournal(current => {
    if (JSON.stringify(current.plans[day] ?? []) !== JSON.stringify(previous)) {
      throw new StorageError('planConflict')
    }
    current.plans[day] = [...plan]
    current.planStarts ??= {}
    if (plan.length && !previous.length) current.planStarts[day] = todayDate()
    if (!plan.length) delete current.planStarts[day]
  })
}

export function saveWorkout(date: string, entries: ExerciseEntry[], previous?: ExerciseEntry[]) {
  updateJournal(current => {
    if (JSON.stringify(current.workouts[date]) !== JSON.stringify(previous)) {
      throw new StorageError('workoutConflict')
    }
    current.workouts[date] = entries
  })
}

export function exportBackup() {
  const raw = localStorage.getItem(storageKey)
  return raw ?? JSON.stringify(journal.value, null, 2)
}

export function restoreBackup(backup: Journal) {
  initializePlanStarts(backup)
  writeJournal(backup)
}
