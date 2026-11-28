<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { Activity, ChevronDown, TrendingUp } from '@lucide/vue'
import {
  Chart as ChartJS, LineElement, LinearScale, PointElement, Tooltip,
  type ChartData, type ChartOptions,
} from 'chart.js'
import { Line } from 'vue-chartjs'
import { chartDate, exerciseName, formatDate, formatWeight, locale, t } from '../i18n.ts'
import { chartSeries, exerciseIds, type ExerciseId, type Session } from '../journal.ts'
import { theme } from '../preferences.ts'

ChartJS.register(LineElement, LinearScale, PointElement, Tooltip)

const props = defineProps<{ title: string; sessions: Session[]; collapsible?: boolean }>()
const titleId = useId()
const expanded = ref(false)
const filter = ref<ExerciseId | ''>('')
const series = computed(() => chartSeries(props.sessions))
const choices = computed(() => exerciseIds.filter(id => series.value.has(id)))

watch(choices, ids => {
  if (filter.value && !ids.includes(filter.value)) filter.value = ''
})

const visible = computed(() => filter.value ? choices.value.filter(id => id === filter.value) : choices.value)
const palette = computed(() => theme.value === 'dark'
  ? {
      lines: ['#79a7ff', '#f8b779', '#baadff', '#f68bb1', '#80d1ff', '#f5d18a', '#ef9c89'],
      grid: '#2c374a',
      axis: '#aab8cc',
    }
  : {
      lines: ['#184db8', '#985218', '#6146a8', '#a23a6b', '#256a8c', '#856313', '#9b3e31'],
      grid: '#d8e1f0',
      axis: '#4a5a73',
    })
const dashes = [[], [6, 4], [2, 3]]

function colorFor(id: ExerciseId) {
  const { lines } = palette.value
  return lines[exerciseIds.indexOf(id) % lines.length]
}

const data = computed<ChartData<'line', { x: number; y: number; date: string; weights: number[] }[]>>(() => ({
  datasets: visible.value.map(id => ({
    key: id,
    label: exerciseName(id),
    data: series.value.get(id) ?? [],
    borderColor: colorFor(id),
    backgroundColor: colorFor(id),
    borderDash: dashes[Math.floor(exerciseIds.indexOf(id) / palette.value.lines.length)],
    borderWidth: 2,
    pointRadius: 3,
    pointHoverRadius: 6,
    pointHitRadius: 16,
  })),
}))

const singleDayBounds = computed(() => {
  const { datasets } = data.value
  const first = datasets[0]?.data[0]?.x
  return first !== undefined && datasets.every(({ data: points }) => points.length === 1 && points[0]?.x === first)
    ? { min: first - 2, max: first + 2 }
    : {}
})

const options = computed<ChartOptions<'line'>>(() => ({
  locale: locale.value,
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  interaction: { mode: 'nearest', intersect: false },
  scales: {
    x: {
      type: 'linear',
      ...singleDayBounds.value,
      grid: { color: palette.value.grid },
      border: { color: palette.value.grid },
      ticks: { color: palette.value.axis, precision: 0, maxTicksLimit: 6, callback: value => chartDate(Number(value)) },
    },
    y: {
      type: 'linear',
      grace: '12%',
      min: 0,
      grid: { color: palette.value.grid },
      border: { display: false },
      ticks: { color: palette.value.axis, maxTicksLimit: 6 },
    },
  },
  plugins: {
    tooltip: {
      displayColors: false,
      padding: 12,
      callbacks: {
        title: ([point]) => {
          const raw = point?.raw as { date: string } | undefined
          return raw ? formatDate(raw.date) : ''
        },
        label: point => t('chartPoint', {
          exercise: point.dataset.label ?? '',
          weight: formatWeight(point.parsed.y ?? 0),
          unit: t('kg'),
        }),
        afterLabel: point => {
          const { weights } = point.raw as { weights: number[] }
          return t('chartSets', { weights: weights.map(formatWeight).join(' / '), unit: t('kg') })
        },
      },
    },
  },
}))
</script>

<template>
  <section class="panel data-panel" :aria-labelledby="titleId">
    <button type="button" :disabled="!collapsible" class="chart-toggle" :aria-expanded="collapsible ? expanded : undefined" :aria-controls="`${titleId}-content`" @click="expanded = !expanded">
      <span class="panel-heading">
        <span class="panel-icon"><TrendingUp :size="19" /></span>
        <span>
          <span :id="titleId" class="chart-toggle-title">{{ title }}</span>
          <span class="chart-toggle-subtitle">{{ t('chartMetric', { unit: t('kg') }) }}</span>
        </span>
      </span>
      <ChevronDown v-if="collapsible" :size="19" class="chart-toggle-chevron" :class="{ 'is-expanded': expanded }" />
    </button>
    <div v-if="!collapsible || expanded" :id="`${titleId}-content`" class="chart-content">
    <div class="panel-head chart-head">
      <label class="select-wrap">
        <span class="sr-only">{{ t('exerciseFilter') }}</span>
        <select v-model="filter" :disabled="!choices.length">
          <option value="">{{ t('allExercises') }}</option>
          <option v-for="id in choices" :key="id" :value="id">{{ exerciseName(id) }}</option>
        </select>
        <ChevronDown :size="15" />
      </label>
    </div>

    <div v-if="visible.length" class="chart-stage">
      <Line :data="data" :options="options" dataset-id-key="key" :aria-label="title" />
    </div>
    <div v-else class="chart-stage chart-empty">
      <div class="empty-message">
        <span class="empty-icon"><Activity :size="21" /></span>
        <strong>{{ t('chartEmpty') }}</strong>
        <p>{{ t('chartEmptyHint') }}</p>
      </div>
    </div>

    <ul v-if="visible.length" class="chart-legend" :aria-label="t('chartLegend')">
      <li v-for="id in visible" :key="id">
        <span :style="{ background: colorFor(id) }"></span>{{ exerciseName(id) }}
      </li>
    </ul>
    </div>
  </section>
</template>
