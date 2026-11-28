import { computed } from 'vue'
import { dateFromNumber, shiftDate } from './dates.ts'
import { catalog, type ExerciseId } from './journal.ts'
import en, { type MessageKey } from './locales/en.ts'
import uk from './locales/uk.ts'
import ru from './locales/ru.ts'
import sk from './locales/sk.ts'
import { language } from './preferences.ts'

const dictionaries = { en, uk, ru, sk }
const localeCodes = { en: 'en-GB', uk: 'uk-UA', ru: 'ru-RU', sk: 'sk-SK' }

export const locale = computed(() => localeCodes[language.value])
const dictionary = computed(() => dictionaries[language.value])

export function t(key: MessageKey, values?: Record<string, string | number>) {
  const message = dictionary.value.text[key]
  return values ? message.replace(/\{(\w+)\}/g, (token, name: string) => String(values[name] ?? token)) : message
}

export const exerciseName = (id: ExerciseId) => dictionary.value.exercises[id]
export const exerciseGroup = (id: ExerciseId) => dictionary.value.groups[catalog[id]]

const formats = computed(() => {
  const code = locale.value
  return {
    fullDate: new Intl.DateTimeFormat(code, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }),
    shortDate: new Intl.DateTimeFormat(code, { timeZone: 'UTC', day: 'numeric', month: 'short' }),
    range: new Intl.DateTimeFormat(code, { timeZone: 'UTC', day: 'numeric', month: 'long' }),
    weekday: new Intl.DateTimeFormat(code, { timeZone: 'UTC', weekday: 'long' }),
    shortWeekday: new Intl.DateTimeFormat(code, { timeZone: 'UTC', weekday: 'short' }),
    weight: new Intl.NumberFormat(code, { maximumFractionDigits: 3 }),
    inputWeight: new Intl.NumberFormat(code, { maximumFractionDigits: 3, useGrouping: false }),
  }
})

export const formatWeight = (weight: number) => formats.value.weight.format(weight)
export const formatInputWeight = (weight: number) => formats.value.inputWeight.format(weight)
export const formatDate = (date: string) => formats.value.fullDate.format(new Date(date))
export const chartDate = (day: number) => formats.value.shortDate.format(dateFromNumber(day))

export function weekdayName(date: string, short = false) {
  const name = (short ? formats.value.shortWeekday : formats.value.weekday).format(new Date(date))
  return name.charAt(0).toLocaleUpperCase(locale.value) + name.slice(1)
}

export function weekRange(monday: string) {
  const sunday = shiftDate(monday, 6)
  const formatter = monday.slice(0, 4) === sunday.slice(0, 4) ? formats.value.range : formats.value.fullDate
  return formatter.formatRange(new Date(monday), new Date(sunday))
}
