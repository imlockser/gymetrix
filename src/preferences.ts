import { computed, ref, watch } from 'vue'

export const languageNames = {
  en: 'English',
  uk: 'Українська',
  ru: 'Русский',
  sk: 'Slovenčina',
} as const

export type Language = keyof typeof languageNames

function readPreference(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The selection still applies for this visit when browser storage is unavailable.
  }
}

const languageKey = 'gymetrix:language'
const savedLanguage = readPreference(languageKey)
export const language = ref<Language>(
  savedLanguage && Object.hasOwn(languageNames, savedLanguage) ? savedLanguage as Language : 'en',
)

watch(language, value => {
  document.documentElement.lang = value
  savePreference(languageKey, value)
}, { immediate: true })

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
const themeKey = 'gymetrix:theme'
const savedTheme = readPreference(themeKey)
const initialTheme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : null
export const themeOverride = ref<'light' | 'dark' | null>(initialTheme)
const systemDark = ref(systemTheme.matches)
systemTheme.addEventListener('change', event => { systemDark.value = event.matches })

export const theme = computed(() => themeOverride.value ?? (systemDark.value ? 'dark' : 'light'))

watch(theme, value => {
  document.documentElement.dataset.theme = value
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', value === 'dark' ? '#131722' : '#f3f6fc')
}, { immediate: true, flush: 'sync' })

watch(themeOverride, value => {
  if (value) savePreference(themeKey, value)
})
