<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { CalendarDays, ChevronLeft, ChevronRight, X } from '@lucide/vue'
import { mondayOf, shiftDate, todayDate } from '../dates.ts'
import { formatDate, locale, t, weekdayName } from '../i18n.ts'

const props = defineProps<{ value: string }>()
const emit = defineEmits<{ select: [date: string] }>()
const dialog = ref<HTMLDialogElement>()
const month = ref(props.value.slice(0, 7) + '-01')
const today = todayDate()
const title = computed(() => new Intl.DateTimeFormat(locale.value, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(month.value)))
const dates = computed(() => Array.from({ length: 42 }, (_, i) => shiftDate(mondayOf(month.value), i)))
const weekdays = computed(() => Array.from({ length: 7 }, (_, i) => weekdayName(shiftDate('2026-11-23', i), true)))
function move(offset: number) {
  const date = new Date(month.value)
  date.setUTCMonth(date.getUTCMonth() + offset)
  month.value = date.toISOString().slice(0, 10)
}
async function open() {
  month.value = props.value.slice(0, 7) + '-01'
  dialog.value?.showModal()
  await nextTick()
  dialog.value?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus()
}
function select(date: string) {
  emit('select', date)
  dialog.value?.close()
}
function keyboard(event: KeyboardEvent, date: string) {
  const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
  if (offset === undefined) return
  event.preventDefault()
  const next = shiftDate(date, offset)
  if (next.slice(0, 7) !== month.value.slice(0, 7)) month.value = next.slice(0, 7) + '-01'
  nextTick(() => dialog.value?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)?.focus())
}
</script>

<template>
  <button type="button" class="calendar-picker" :aria-label="t('chooseDate')" aria-haspopup="dialog" @click="open"><CalendarDays :size="19" /></button>
  <Teleport to="body">
    <dialog ref="dialog" class="date-picker-dialog" :aria-label="t('chooseDate')" @click="event => { if (event.target === dialog) dialog?.close() }">
      <div class="date-picker-heading"><h2>{{ t('chooseDate') }}</h2><button type="button" class="icon-button" :aria-label="t('close')" @click="dialog?.close()"><X :size="20" /></button></div>
      <div class="date-picker-month">
        <button type="button" class="icon-button" :aria-label="t('previousMonth')" @click="move(-1)"><ChevronLeft :size="19" /></button>
        <strong aria-live="polite">{{ title }}</strong>
        <button type="button" class="icon-button" :aria-label="t('nextMonth')" @click="move(1)"><ChevronRight :size="19" /></button>
      </div>
      <div class="date-picker-grid">
        <span v-for="day in weekdays" :key="day" class="date-picker-weekday">{{ day }}</span>
        <button v-for="date in dates" :key="date" type="button" :data-date="date" :aria-label="formatDate(date)" :aria-pressed="date === value" :aria-current="date === today ? 'date' : undefined"
          :class="{ 'outside-month': date.slice(0, 7) !== month.slice(0, 7), 'selected-week': mondayOf(date) === mondayOf(value) }"
          @click="select(date)" @keydown="keyboard($event, date)">{{ Number(date.slice(-2)) }}</button>
      </div>
      <button type="button" class="button secondary date-picker-current" @click="select(today)">{{ t('thisWeek') }}</button>
    </dialog>
  </Teleport>
</template>
