<script setup lang="ts">
import ExerciseDemo from './ExerciseDemo.vue'
import { computed, ref, watch } from 'vue'
import { ClipboardList, Dumbbell, Minus, Plus, Save } from '@lucide/vue'
import { exerciseGroup, exerciseName, formatInputWeight, formatWeight, locale, t } from '../i18n.ts'
import { hasRecordedData, maxSets, maxWeight, parseWeight, updateWeight, type ExerciseEntry, type ExerciseId } from '../journal.ts'
import type { MessageKey } from '../locales/en.ts'
import { saveWorkout, StorageError } from '../store.ts'

const props = defineProps<{
  date: string
  ids: ExerciseId[]
  entries?: ExerciseEntry[]
  previous?: ExerciseEntry[]
}>()
const emit = defineEmits<{ dirty: [value: boolean]; saved: [entries: ExerciseEntry[]] }>()

const rows = ref<{ id: ExerciseId; weights: string[]; duration: string }[]>([])
const error = ref<MessageKey | ''>('')
const success = ref(false)
const invalidSet = ref<{ id: ExerciseId; number: number }>()
const errorMessage = computed(() => {
  if (invalidSet.value) {
    return t('invalidWeight', {
      exercise: exerciseName(invalidSet.value.id),
      number: invalidSet.value.number,
      max: formatWeight(maxWeight),
      unit: t('kg'),
    })
  }
  return error.value ? t(error.value) : ''
})
let baseline = props.entries

function previousWeights(id: ExerciseId) {
  return props.previous?.find(entry => entry.id === id)?.weights ?? []
}

watch([() => props.ids, () => props.entries], ([ids, entries]) => {
  const sessionChanged = JSON.stringify(entries) !== JSON.stringify(baseline)
  baseline = entries
  rows.value = ids.map(id => {
    const existing = !sessionChanged && rows.value.find(row => row.id === id)
    if (existing) return existing
    const recorded = baseline?.find(entry => entry.id === id)?.weights
    return {
      id,
      duration: baseline?.find(entry => entry.id === id)?.durationMinutes?.toString() ?? '',
      weights: recorded?.length ? recorded.map(formatInputWeight) : Array<string>(previousWeights(id).length || 3).fill(''),
    }
  })
}, { immediate: true })

watch(locale, () => {
  for (const row of rows.value) {
    row.weights = row.weights.map(input => {
      const weight = parseWeight(input)
      return weight === null ? input : formatInputWeight(weight)
    })
  }
})

function dirty() {
  error.value = ''
  success.value = false
  invalidSet.value = undefined
  emit('dirty', true)
}

function resize(weights: string[], offset: number) {
  if (offset > 0) weights.push(weights.at(-1) ?? '')
  else weights.pop()
  dirty()
}

function changeWeight(weights: string[], index: number, event: Event) {
  updateWeight(weights, index, (event.target as HTMLInputElement).value)
  dirty()
}

function placeholder(id: ExerciseId, index: number) {
  const weight = previousWeights(id)[index]
  return weight === undefined ? '0' : formatInputWeight(weight)
}

function submit(event: SubmitEvent) {
  invalidSet.value = undefined
  error.value = ''
  success.value = false
  const form = event.currentTarget as HTMLFormElement
  const entries: ExerciseEntry[] = []
  for (const { id, weights, duration } of rows.value) {
    if (id === 'cardio') {
      const minutes = parseWeight(duration)
      if (duration.trim() && (minutes === null || minutes <= 0 || minutes > 1440)) {
        error.value = 'invalidDuration'
        form.querySelector<HTMLInputElement>('#cardio-duration')?.focus()
        return
      }
      entries.push({ id, weights: [], ...(duration.trim() ? { durationMinutes: minutes! } : {}) })
      continue
    }
    if (weights.every(weight => !weight.trim())) {
      entries.push({ id, weights: [] })
      continue
    }
    const values: number[] = []
    for (const [index, input] of weights.entries()) {
      const weight = parseWeight(input)
      if (weight === null) {
        invalidSet.value = { id, number: index + 1 }
        form.querySelector<HTMLInputElement>(`#weight-${id}-${index}`)?.focus()
        return
      }
      values.push(weight)
    }
    entries.push({ id, weights: values })
  }
  if (!entries.some(hasRecordedData)) {
    error.value = 'workoutRequired'
    return
  }

  try {
    saveWorkout(props.date, entries, baseline)
    baseline = entries
    emit('saved', entries)
    emit('dirty', false)
    error.value = ''
    success.value = true
  } catch (cause) {
    error.value = cause instanceof StorageError ? cause.code : 'workoutSaveFailed'
  }
}
</script>

<template>
  <form class="workout-form" aria-labelledby="workout-title" @submit.prevent="submit">
    <div class="section-head">
      <div class="panel-heading">
        <span class="panel-icon"><ClipboardList :size="19" /></span>
        <div>
          <h2 id="workout-title" tabindex="-1">{{ t('workoutTitle') }}</h2>
          <p>{{ t('workoutHint') }}</p>
        </div>
      </div>
    </div>

    <fieldset v-for="({ id, weights, ...row }) in rows" :key="id" class="panel exercise-entry">
      <legend class="sr-only">{{ exerciseName(id) }}</legend>
      <div class="entry-head">
        <div class="panel-heading">
          <span class="exercise-icon"><Dumbbell :size="19" /></span>
          <div>
            <h3>{{ exerciseName(id) }}</h3>
            <p>{{ exerciseGroup(id) }}</p>
          </div>
        </div>
        <div v-if="id !== 'cardio'" class="stepper" role="group" :aria-label="t('setCountFor', { exercise: exerciseName(id) })">
          <button type="button" class="icon-button" :aria-label="t('removeSet', { exercise: exerciseName(id) })"
            :disabled="weights.length <= 1" @click="resize(weights, -1)">
            <Minus :size="16" />
          </button>
          <output :aria-label="t('setCount', { count: weights.length })">{{ weights.length }}</output>
          <button type="button" class="icon-button" :aria-label="t('addSet', { exercise: exerciseName(id) })"
            :disabled="weights.length >= maxSets" @click="resize(weights, 1)">
            <Plus :size="16" />
          </button>
        </div>
      </div>

      <ExerciseDemo v-if="id !== 'cardio'" :id="id" />

      <p v-if="previousWeights(id).length" class="last-week">
        {{ t('lastWeekWeights', { weights: previousWeights(id).map(formatWeight).join(' / '), unit: t('kg') }) }}
      </p>

      <label v-if="id === 'cardio'" class="set-field cardio-duration">
        <span>{{ t('durationMinutes') }}</span>
        <input id="cardio-duration" type="text" inputmode="decimal" :value="row.duration" @input="rows.find(item => item.id === id)!.duration = ($event.target as HTMLInputElement).value; dirty()" />
      </label>
      <div v-else class="set-grid">
        <label v-for="(_, index) in weights" :key="index" class="set-field">
          <span>{{ t('setNumber', { number: index + 1 }) }}</span>
          <span class="weight-input">
            <input :id="`weight-${id}-${index}`" type="text" inputmode="decimal" autocomplete="off"
              :value="weights[index]" :placeholder="placeholder(id, index)"
              :aria-label="t('weightInput', { exercise: exerciseName(id), number: index + 1 })"
              @input="changeWeight(weights, index, $event)" />
            <span aria-hidden="true">{{ t('kg') }}</span>
          </span>
        </label>
      </div>
    </fieldset>

    <div v-if="errorMessage || success" class="workout-feedback">
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
      <p v-if="success" class="form-success" role="status">{{ t('workoutSaved') }}</p>
    </div>
    <div class="workout-actions">
      <button type="submit" class="button primary"><Save :size="18" /> {{ t('saveWorkout') }}</button>
    </div>
  </form>
</template>
