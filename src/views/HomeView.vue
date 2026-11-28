<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CalendarDays, Check, Dumbbell, Minus, Plus } from '@lucide/vue'
import ProgressChart from '../components/ProgressChart.vue'
import DatePicker from '../components/DatePicker.vue'
import WorkoutHistory from '../components/WorkoutHistory.vue'
import { isDate, mondayOf, shiftDate, todayDate } from '../dates.ts'
import { formatDate, t, weekdayName, weekRange } from '../i18n.ts'
import { calendarDay, listSessions } from '../journal.ts'
import { journal } from '../store.ts'

const route = useRoute()
const router = useRouter()
const today = todayDate()
const thisWeek = mondayOf(today)
const monday = computed(() => isDate(route.query.week) ? mondayOf(route.query.week) : thisWeek)
const sessions = computed(() => listSessions(journal.value))
const todayRecorded = computed(() => calendarDay(journal.value, today, today).saved)
const weekGrid = ref<HTMLElement>()
function positionWeek() {
  const grid = weekGrid.value
  const current = grid?.querySelector<HTMLElement>('.day-card--today')
  if (grid) grid.scrollTo({ left: current ? current.offsetLeft - grid.offsetLeft - 3 : 0 })

}
watch(monday, () => nextTick(positionWeek))
onMounted(positionWeek)
const days = computed(() => Array.from({ length: 7 }, (_, index) => {
  const date = shiftDate(monday.value, index)
  return calendarDay(journal.value, date, today)
}))

function navigateWeek(offset: number) {
  const week = offset === 0 ? thisWeek : shiftDate(monday.value, offset * 7)
  if (isDate(week)) router.replace({ name: 'home', query: week === thisWeek ? {} : { week } })
}
function chooseDate(date: string) {
  if (isDate(date)) router.replace({ name: 'home', query: mondayOf(date) === thisWeek ? {} : { week: mondayOf(date) } })
}
</script>

<template>
  <section class="hero home-hero">
    <div class="hero-content">
      <p class="hero-date"><CalendarDays :size="16" />{{ formatDate(today) }}</p>
      <h1>{{ t('weekTitle') }}</h1>
      <RouterLink class="button primary" :to="{ name: 'day', params: { date: today } }">
        <Dumbbell v-if="todayRecorded" :size="19" />
        <Plus v-else :size="19" />
        {{ t(todayRecorded ? 'openWorkout' : 'logWorkout') }}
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
        <DatePicker :value="monday" @select="chooseDate" />
      </div>
    </div>

    <div class="week-carousel">
    <div ref="weekGrid" class="week-grid" tabindex="0" :aria-label="t('schedule')">
      <RouterLink
        v-for="day in days" :key="day.date" class="day-card"
        :class="{ 'day-card--today': day.date === today, 'day-card--active': day.saved || day.count > 0, 'day-card--empty': !day.saved && !day.count, 'day-card--missed': day.missed }"
        :to="{ name: 'day', params: { date: day.date } }"
        :aria-current="day.date === today ? 'date' : undefined"
      >
        <span class="day-caption">
          <span>{{ weekdayName(day.date, true) }}</span>
          <span v-if="day.date === today" class="today-dot" aria-hidden="true"></span>
        </span>
        <time :datetime="day.date">{{ Number(day.date.slice(-2)) }}</time>
        <span v-if="!day.missed" class="day-status" :class="{ 'day-status--saved': day.saved, 'day-status--planned': day.count && !day.saved }">
          <Check v-if="day.saved" :size="13" />
          <Dumbbell v-else-if="day.count" :size="13" />
          <Minus v-else :size="13" class="day-rest-icon" aria-hidden="true" />
          <span v-if="day.count" class="day-compact-count" aria-hidden="true">{{ day.count }}</span>
          <span class="day-status-label">{{ day.saved ? t('recorded') : day.missed ? t('missedWorkout') : day.count ? t('trainingDay') : t('noPlan') }}</span>
        </span>
        <span v-if="day.missed" class="day-missed-label">{{ t('missedWorkout') }}</span>
        <span v-if="day.count && !day.missed" class="day-exercise-count">{{ t('exerciseCount', { count: day.count }) }}</span>
        <span class="sr-only">{{ weekdayName(day.date) }}, {{ formatDate(day.date) }}</span>
      </RouterLink>
    </div>
    </div>
  </section>

  <div class="dashboard-grid">
    <ProgressChart :title="t('overallProgress')" :sessions="sessions" />
    <WorkoutHistory :sessions="sessions" />
  </div>
</template>
