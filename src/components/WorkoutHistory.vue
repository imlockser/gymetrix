<script setup lang="ts">
import { CalendarDays, ChevronDown, History } from '@lucide/vue'
import { useId } from 'vue'
import { exerciseName, formatDate, formatWeight, t } from '../i18n.ts'
import type { Session } from '../journal.ts'

defineProps<{ sessions: Session[] }>()
const titleId = useId()
</script>

<template>
  <section class="panel data-panel" :aria-labelledby="titleId">
    <div class="panel-head">
      <div class="panel-heading">
        <span class="panel-icon"><History :size="19" /></span>
        <div>
          <h2 :id="titleId">{{ t('history') }}</h2>
          <p>{{ t('historyHint') }}</p>
        </div>
      </div>
    </div>
    <div v-if="!sessions.length" class="history-empty empty-message">
      <span class="empty-icon"><CalendarDays :size="21" /></span>
      <strong>{{ t('historyEmpty') }}</strong>
      <p>{{ t('historyEmptyHint') }}</p>
    </div>
    <div v-else class="history-list">
      <details v-for="session in sessions" :key="session.date" class="history-item">
        <summary>
          <div>
            <strong><time :datetime="session.date">{{ formatDate(session.date) }}</time></strong>
            <small>{{ t('exerciseCount', { count: session.exercises.length }) }}</small>
          </div>
          <ChevronDown :size="17" />
        </summary>
        <ul>
          <li v-for="exercise in session.exercises" :key="exercise.id">
            <strong>{{ exerciseName(exercise.id) }}</strong>
            <span>{{ exercise.id === 'cardio' ? `${t('durationMinutes')}: ${formatWeight(exercise.durationMinutes ?? 0)}` : `${exercise.weights.map(formatWeight).join(' / ')} ${t('kg')}` }}</span>
          </li>
        </ul>
        <RouterLink class="text-link" :to="{ name: 'day', params: { date: session.date } }">
          {{ t('openWorkout') }}
        </RouterLink>
      </details>
    </div>
  </section>
</template>
