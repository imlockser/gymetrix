<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { Archive, Download, HardDrive, Upload, X } from '@lucide/vue'
import { todayDate } from '../dates.ts'
import { t } from '../i18n.ts'
import type { MessageKey } from '../locales/en.ts'
import { parseJournal, type Journal } from '../journal.ts'
import { exportBackup, restoreBackup, StorageError } from '../store.ts'

const dialog = ref<HTMLDialogElement>()
const fileInput = ref<HTMLInputElement>()
const status = ref<MessageKey | ''>('')
const error = ref<MessageKey | ''>('')
const pending = shallowRef<Journal>()
const fileName = ref('')
let selectedFile: File | undefined

function open() {
  selectedFile = undefined
  pending.value = undefined
  status.value = ''
  error.value = ''
  dialog.value?.showModal()
}

function download() {
  error.value = ''
  try {
    const file = new Blob([exportBackup()], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = `gymetrix-${todayDate()}.json`
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    status.value = 'backupDownloaded'
  } catch {
    error.value = 'backupExportFailed'
  }
}

async function readFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  selectedFile = file
  pending.value = undefined
  status.value = ''
  error.value = ''
  try {
    const data = await file.text()
    if (file !== selectedFile) return
    pending.value = parseJournal(data)
    fileName.value = file.name
  } catch {
    if (file === selectedFile) error.value = 'invalidBackup'
  }
}

function restore() {
  if (!pending.value) return
  try {
    restoreBackup(pending.value)
    pending.value = undefined
    status.value = 'backupRestored'
    error.value = ''
  } catch (cause) {
    error.value = cause instanceof StorageError ? cause.code : 'restoreFailed'
  }
}
</script>

<template>
  <button type="button" class="button secondary backup-trigger" :aria-label="t('backup')" :title="t('backup')" @click="open">
    <Archive :size="17" /> <span>{{ t('backup') }}</span>
  </button>
  <dialog ref="dialog" class="panel backup-dialog" aria-labelledby="backup-title">
    <div class="panel-head">
      <div class="panel-heading">
        <span class="panel-icon"><HardDrive :size="19" /></span>
        <h2 id="backup-title">{{ t('backup') }}</h2>
      </div>
      <form method="dialog">
        <button class="icon-button" type="submit" :aria-label="t('close')"><X :size="20" /></button>
      </form>
    </div>
    <p class="muted">{{ t('backupHint') }}</p>
    <div class="form-actions backup-actions">
      <button type="button" class="button secondary" @click="fileInput?.click()">
        <Upload :size="18" /> {{ t('importBackup') }}
      </button>
      <button type="button" class="button primary" @click="download">
        <Download :size="18" /> {{ t('exportBackup') }}
      </button>
    </div>
    <input ref="fileInput" type="file" accept=".json,application/json" hidden @change="readFile" />
    <div v-if="pending" class="backup-confirm">
      <p>{{ t('backupReplacePrompt', { file: fileName }) }}</p>
      <div class="form-actions">
        <button type="button" class="button secondary" @click="pending = undefined">{{ t('cancel') }}</button>
        <button type="button" class="button primary" @click="restore">{{ t('replaceData') }}</button>
      </div>
    </div>
    <p v-if="status" class="form-success" role="status">{{ t(status) }}</p>
    <p v-if="error" class="form-error" role="alert">{{ t(error) }}</p>
  </dialog>
</template>
