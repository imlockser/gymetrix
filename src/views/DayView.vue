<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { CalendarDays, Check, ChevronLeft, Dumbbell, ListOrdered } from '@lucide/vue'
import PlanEditor from '../components/PlanEditor.vue'
import ProgressChart from '../components/ProgressChart.vue'
import WorkoutForm from '../components/WorkoutForm.vue'
import { mondayOf, shiftDate, weekday } from '../dates.ts'
import { formatDate, t, weekdayName } from '../i18n.ts'
import type { MessageKey } from '../locales/en.ts'
import { listSessions, type ExerciseId } from '../journal.ts'
import { journal, savePlan, StorageError } from '../store.ts'

const props = defineProps<{ date: string }>()
const day = weekday(props.date)
const dayName = computed(() => weekdayName(props.date))
const entries = shallowRef(journal.value.workouts[props.date])
const plan = shallowRef(journal.value.plans[day] ?? [])
const planDraft = ref<ExerciseId[]>([...plan.value])
const editing = ref(!plan.value.length && !entries.value)
const planError = ref<MessageKey | ''>('')
const workoutDirty = ref(false)
const sessions = computed(() => listSessions(journal.value, day))
const previous = computed(() => journal.value.workouts[shiftDate(props.date, -7)])
const ids = computed(() => entries.value?.map(entry => entry.id) ?? plan.value)
const planDirty = computed(() => planDraft.value.join(',') !== plan.value.join(','))

watch(journal, next => {
  if (!planDirty.value) {
    plan.value = next.plans[day] ?? []
    planDraft.value = [...plan.value]
  }
  if (!workoutDirty.value) entries.value = next.workouts[props.date]
})

function openPlan() {
  planDraft.value = [...plan.value]
  planError.value = ''
  editing.value = true
}

function closePlan() {
  planDraft.value = [...plan.value]
  editing.value = false
}

function confirmPlan() {
  try {
    if (workoutDirty.value && !entries.value && ids.value.some(id => !planDraft.value.includes(id))
      && !window.confirm(t('discardRemoved'))) return
    savePlan(day, planDraft.value, plan.value)
    plan.value = [...planDraft.value]
    if (!ids.value.length) workoutDirty.value = false
    editing.value = false
    planError.value = ''
    void nextTick(() => document.getElementById('workout-title')?.focus())
  } catch (cause) {
    planError.value = cause instanceof StorageError ? cause.code : 'planSaveFailed'
  }
}

function confirmLeave() {
  return !(workoutDirty.value || planDirty.value) || window.confirm(t('leaveUnsaved'))
}

function beforeUnload(event: BeforeUnloadEvent) {
  if (workoutDirty.value || planDirty.value) event.preventDefault()
}

onBeforeRouteLeave(confirmLeave)
onBeforeRouteUpdate((to, from) => to.path === from.path || confirmLeave())
onMounted(() => window.addEventListener('beforeunload', beforeUnload))
onUnmounted(() => window.removeEventListener('beforeunload', beforeUnload))
</script>

<template>
  <RouterLink class="back-link" :to="{ name: 'home', query: { week: mondayOf(date) } }">
    <ChevronLeft :size="18" /> {{ t('backToSchedule') }}
  </RouterLink>

  <section class="hero day-hero">
    <div class="hero-content">
      <p class="hero-date"><CalendarDays :size="16" />{{ formatDate(date) }}</p>
      <h1>{{ dayName }}</h1>
      <p v-if="entries" class="saved-indicator"><Check :size="16" /> {{ t('workoutRecorded') }}</p>
    </div>
    <button v-if="!editing" type="button" class="button secondary" @click="openPlan">
      <ListOrdered :size="18" /> {{ t(plan.length ? 'editPlan' : 'createPlan') }}
    </button>
  </section>

  <PlanEditor v-if="editing" v-model="planDraft" :error="planError ? t(planError) : ''" @save="confirmPlan" @cancel="closePlan" />

  <section v-if="!ids.length && !editing" class="panel empty-day empty-message">
    <span class="empty-icon"><Dumbbell :size="21" /></span>
    <h2>{{ t('emptyDay') }}</h2>
    <p>{{ t('emptyDayHint') }}</p>
    <button type="button" class="button primary" @click="openPlan">{{ t('addExercises') }}</button>
  </section>

  <div v-if="ids.length || sessions.length" class="day-layout" :class="{ 'day-layout--chart-only': !ids.length }">
    <WorkoutForm v-if="ids.length" :date="date" :ids="ids" :entries="entries" :previous="previous"
      @dirty="workoutDirty = $event" @saved="entries = $event" />
    <ProgressChart collapsible :title="t('dayProgress', { day: dayName })" :sessions="sessions" />
  </div>
</template>
