<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, Moon, Settings, Sun, X } from '@lucide/vue'
import { t } from '../i18n.ts'
import { language, languageNames, theme, themeOverride } from '../preferences.ts'

const dialog = ref<HTMLDialogElement>()
</script>

<template>
  <button type="button" class="icon-button settings-trigger" :aria-label="t('settings')" :title="t('settings')"
    aria-haspopup="dialog" @click="dialog?.showModal()">
    <Settings :size="19" />
  </button>

  <dialog ref="dialog" class="panel backup-dialog settings-dialog" aria-labelledby="settings-title">
    <div class="panel-head">
      <div class="panel-heading">
        <span class="panel-icon"><Settings :size="19" /></span>
        <h2 id="settings-title">{{ t('settings') }}</h2>
      </div>
      <form method="dialog">
        <button class="icon-button" type="submit" :aria-label="t('close')"><X :size="20" /></button>
      </form>
    </div>

    <label class="settings-language">
      <span>{{ t('language') }}</span>
      <span class="select-wrap">
        <select v-model="language">
          <option v-for="(name, code) in languageNames" :key="code" :value="code" :lang="code">{{ name }}</option>
        </select>
        <ChevronDown :size="15" />
      </span>
    </label>

    <fieldset class="settings-theme">
      <legend>{{ t('appearance') }}</legend>
      <div class="theme-options">
        <label v-for="option in (['light', 'dark'] as const)" :key="option" class="theme-option">
          <input class="sr-only" type="radio" name="theme" :value="option" :checked="theme === option"
            @change="themeOverride = option" @click="themeOverride = option" />
          <Sun v-if="option === 'light'" :size="18" />
          <Moon v-else :size="18" />
          <span>{{ t(option) }}</span>
        </label>
      </div>
    </fieldset>
  </dialog>
</template>
