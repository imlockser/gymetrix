<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CalendarDays, Check, ChevronLeft, ChevronRight, Dumbbell, Plus } from '@lucide/vue'
import ProgressChart from '../components/ProgressChart.vue'
import WorkoutHistory from '../components/WorkoutHistory.vue'
import { isDate, mondayOf, shiftDate, todayDate } from '../dates.ts'
import { formatDate, t, weekdayName, weekRange } from '../i18n.ts'
import { listSessions } from '../journal.ts'
import { journal } from '../store.ts'

const route = useRoute()
const router = useRouter()
const today = todayDate()
const thisWeek = mondayOf(today)
const monday = computed(() => isDate(route.query.week) ? mondayOf(route.query.week) : thisWeek)
const sessions = computed(() => listSessions(journal.value))
const days = computed(() => Array.from({ length: 7 }, (_, index) => {
  const date = shiftDate(monday.value, index)
  const workout = journal.value.workouts[date]
  return {
    date,
    count: workout?.filter(entry => entry.weights.length).length ?? journal.value.plans[index]?.length ?? 0,
    saved: Boolean(workout),
  }
}))

function navigateWeek(offset: number) {
  const week = offset === 0 ? thisWeek : shiftDate(monday.value, offset * 7)
  if (isDate(week)) router.replace({ name: 'home', query: week === thisWeek ? {} : { week } })
}
</script>

<template>
  <section class="hero home-hero">
    <div class="hero-content">
      <p class="hero-date"><CalendarDays :size="16" />{{ formatDate(today) }}</p>
      <h1>{{ t('weekTitle') }}</h1>
      <RouterLink class="button primary" :to="{ name: 'day', params: { date: today } }">
        <Plus :size="19" /> {{ t('logWorkout') }}
      </RouterLink>
    </div>
  </section>

  <section class="week-section" aria-labelledby="week-title">
    <div class="section-head">
      <div>
        <h2 id="week-title">{{ t('schedule') }}</h2>
        <p aria-live="polite">{{ weekRange(monday) }}</p>
      </div>
      <div class="week-controls">
        <button v-if="monday !== thisWeek" class="button subtle" type="button" @click="navigateWeek(0)">
          {{ t('thisWeek') }}
        </button>
        <button type="button" class="icon-button" :aria-label="t('previousWeek')" @click="navigateWeek(-1)">
          <ChevronLeft :size="19" />
        </button>
        <button type="button" class="icon-button" :aria-label="t('nextWeek')" @click="navigateWeek(1)">
          <ChevronRight :size="19" />
        </button>
      </div>
    </div>

    <div class="week-grid">
      <RouterLink
        v-for="day in days" :key="day.date" class="day-card"
        :class="{ 'day-card--today': day.date === today }"
        :to="{ name: 'day', params: { date: day.date } }"
        :aria-current="day.date === today ? 'date' : undefined"
      >
        <span class="day-caption">
          <span>{{ weekdayName(day.date, true) }}</span>
          <span v-if="day.date === today" class="today-dot" aria-hidden="true"></span>
        </span>
        <time :datetime="day.date">{{ Number(day.date.slice(-2)) }}</time>
        <span class="day-status" :class="{ 'day-status--saved': day.saved, 'day-status--planned': day.count && !day.saved }">
          <Check v-if="day.saved" :size="13" />
          <Dumbbell v-else-if="day.count" :size="13" />
          <span class="day-status-label">{{ day.saved ? t('recorded') : day.count ? t('exerciseCount', { count: day.count }) : t('noPlan') }}</span>
          <span v-if="day.count && !day.saved" class="day-count-narrow" aria-hidden="true">{{ day.count }}</span>
        </span>
        <span class="sr-only">{{ weekdayName(day.date) }}, {{ formatDate(day.date) }}</span>
      </RouterLink>
    </div>
  </section>

  <div class="dashboard-grid">
    <ProgressChart :title="t('overallProgress')" :sessions="sessions" />
    <WorkoutHistory :sessions="sessions" />
  </div>
</template>
