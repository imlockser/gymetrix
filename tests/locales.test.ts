import { deepEqual } from 'node:assert/strict'
import { test } from 'node:test'
import { catalog, exerciseIds } from '../src/journal.ts'
import en, { type MessageKey } from '../src/locales/en.ts'
import uk from '../src/locales/uk.ts'
import ru from '../src/locales/ru.ts'
import sk from '../src/locales/sk.ts'

function tokens(text: string) {
  return [...text.matchAll(/\{\w+\}/g)].map(([token]) => token).sort()
}

test('each language translates the journal catalog and uses the same message placeholders', () => {
  const keys = Object.keys(en.text) as MessageKey[]
  const groups = [...new Set(Object.values(catalog))].sort()

  for (const dictionary of [en, uk, ru, sk]) {
    deepEqual(Object.keys(dictionary.exercises).sort(), [...exerciseIds].sort())
    deepEqual(Object.keys(dictionary.groups).sort(), groups)
    deepEqual(Object.keys(dictionary.text).sort(), [...keys].sort())
    for (const key of keys) {
      deepEqual(tokens(dictionary.text[key]), tokens(en.text[key]), key)
    }
  }
})
