<script setup lang="ts">
import { ref } from 'vue'
import { Play, X } from '@lucide/vue'
import { exerciseName, t } from '../i18n.ts'
import { exerciseMedia } from '../exerciseMedia.ts'
import type { ExerciseId } from '../journal.ts'

defineProps<{ id: Exclude<ExerciseId, 'cardio'> }>()
const dialog = ref<HTMLDialogElement>()
const playing = ref(false)
const failed = ref(false)
const attempt = ref(0)

function open() {
  failed.value = false
  playing.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  dialog.value?.showModal()
}
function retry() {
  failed.value = false
  attempt.value++
  playing.value = true
}
</script>

<template>
  <button type="button" class="demo-trigger" :aria-label="`${t('viewTechnique')}: ${exerciseName(id)}`" @click="open">
    <Play :size="14" /> {{ t('viewTechnique') }}
  </button>
  <Teleport to="body">
    <dialog ref="dialog" class="exercise-demo" :aria-label="exerciseName(id)" @close="playing = false"
      @click="event => { if (event.target === dialog) dialog?.close() }">
      <div class="demo-heading">
        <h2>{{ exerciseName(id) }}</h2>
        <button type="button" class="icon-button" :aria-label="t('close')" autofocus @click="dialog?.close()"><X :size="20" /></button>
      </div>
      <div class="demo-stage">
        <p v-if="failed" role="status">{{ t('animationUnavailable') }}</p>
        <img v-else-if="playing" :key="attempt" :src="`https://static.exercisedb.dev/media/${exerciseMedia[id].id}.gif`"
          :alt="exerciseName(id)" width="180" height="180" referrerpolicy="no-referrer" @error="failed = true" />
        <button v-else type="button" class="button secondary" @click="playing = true"><Play :size="18" /> {{ t('playAnimation') }}</button>
      </div>
      <button v-if="failed" type="button" class="button secondary" @click="retry">{{ t('retryAnimation') }}</button>
      <p class="demo-credit"><a href="https://oss.exercisedb.dev/docs" target="_blank" rel="noopener noreferrer">ExerciseDB V1 · AscendAPI</a></p>
    </dialog>
  </Teleport>
</template>
