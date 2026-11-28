<script setup lang="ts">
import ExerciseDemo from './ExerciseDemo.vue'
import { computed, ref } from 'vue'
import { Check, ChevronDown, ChevronUp, Dumbbell, ListOrdered, Plus, Search, X } from '@lucide/vue'
import { exerciseGroup, exerciseName, locale, t } from '../i18n.ts'
import { catalog, exerciseIds, type ExerciseId } from '../journal.ts'

defineProps<{ error: string }>()
const plan = defineModel<ExerciseId[]>({ required: true })
const emit = defineEmits<{ save: []; cancel: [] }>()
const search = ref('')
const groupFilter = ref('')
const groupChoices = computed(() => muscleGroups.map(group => ({ group, name: exerciseGroup(exerciseIds.find(id => catalog[id] === group)!) })))
const matches = computed(() => {
  const query = search.value.trim().toLocaleLowerCase(locale.value)
  return exerciseIds.filter(id => (!groupFilter.value || catalog[id] === groupFilter.value) && `${exerciseName(id)} ${exerciseGroup(id)}`.toLocaleLowerCase(locale.value).includes(query))
})
const muscleGroups = ['chest', 'back', 'legs', 'shoulders', 'arms', 'abs', 'cardio'] as const
const groupedMatches = computed(() => muscleGroups.flatMap(group => {
  const ids = matches.value.filter(id => catalog[id] === group)
    .sort((a, b) => exerciseName(a).localeCompare(exerciseName(b), locale.value))
  return ids.length ? [{ group, name: exerciseGroup(ids[0]!), ids }] : []
}))

function toggle(id: ExerciseId) {
  plan.value = plan.value.includes(id) ? plan.value.filter(item => item !== id) : [...plan.value, id]
}

function move(index: number, offset: number) {
  const next = [...plan.value]
  const item = next[index]
  if (item === undefined) return
  next.splice(index, 1)
  next.splice(index + offset, 0, item)
  plan.value = next
}
</script>

<template>
  <section class="panel editor-panel" aria-labelledby="plan-title">
    <div class="panel-head">
      <div class="panel-heading">
        <span class="panel-icon"><ListOrdered :size="19" /></span>
        <div>
          <h2 id="plan-title">{{ t('planTitle') }}</h2>
          <p>{{ t('planHint') }}</p>
        </div>
      </div>
    </div>

    <ol v-if="plan.length" class="plan-order" :aria-label="t('exerciseOrder')">
      <li v-for="(id, index) in plan" :key="id">
        <span class="order-number">{{ index + 1 }}</span>
        <span class="ordered-name">{{ exerciseName(id) }}</span>
        <ExerciseDemo v-if="id !== 'cardio'" :id="id" />
        <div class="order-actions">
          <button class="icon-button" type="button" :aria-label="t('moveUp', { exercise: exerciseName(id) })"
            :disabled="index === 0" @click="move(index, -1)">
            <ChevronUp :size="18" />
          </button>
          <button class="icon-button" type="button" :aria-label="t('moveDown', { exercise: exerciseName(id) })"
            :disabled="index === plan.length - 1" @click="move(index, 1)">
            <ChevronDown :size="18" />
          </button>
          <button class="icon-button" type="button" :aria-label="t('removeExercise', { exercise: exerciseName(id) })"
            @click="toggle(id)">
            <X :size="17" />
          </button>
        </div>
      </li>
    </ol>

    <div class="catalog-head">
      <h3>{{ t('catalogTitle') }}</h3>
      <label class="search-field">
        <Search :size="17" />
        <span class="sr-only">{{ t('searchExercises') }}</span>
        <input v-model="search" type="search" :placeholder="t('searchExercises')" />
      </label>
    </div>
    <label class="muscle-filter">{{ t('muscleFilter') }}
      <select v-model="groupFilter"><option value="">{{ t('allExercises') }}</option><option v-for="item in groupChoices" :key="item.group" :value="item.group">{{ item.name }}</option></select>
    </label>
    <div v-if="groupedMatches.length" class="catalog-groups">
      <section v-for="{ group, name, ids } in groupedMatches" :key="group" :aria-labelledby="`catalog-${group}`">
        <h4 :id="`catalog-${group}`" class="catalog-group-title">{{ name }} <span>{{ ids.length }}</span></h4>
        <div class="catalog-grid">
          <button v-for="id in ids" :key="id" type="button" class="exercise-choice"
            :aria-pressed="plan.includes(id)" @click="toggle(id)">
            <Dumbbell :size="19" />
            <span><strong>{{ exerciseName(id) }}</strong><small>{{ exerciseGroup(id) }}</small></span>
            <Check v-if="plan.includes(id)" :size="18" class="choice-mark" />
            <Plus v-else :size="18" class="choice-mark" />
          </button>
        </div>
      </section>
    </div>
    <p v-else class="muted">{{ t('noSearchResults') }}</p>

    <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    <div class="form-actions">
      <button type="button" class="button secondary" @click="emit('cancel')">{{ t('cancel') }}</button>
      <button type="button" class="button primary" @click="emit('save')">
        <Check :size="18" /> {{ t('savePlan') }}
      </button>
    </div>
  </section>
</template>
