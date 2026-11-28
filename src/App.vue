<script setup lang="ts">
import { Dumbbell, HardDrive } from '@lucide/vue'
import BackupDialog from './components/BackupDialog.vue'
import SettingsDialog from './components/SettingsDialog.vue'
import { t } from './i18n.ts'
import { storageError } from './store.ts'
</script>

<template>
  <a href="#main-content" class="skip-link" @click.prevent="($refs.main as HTMLElement)?.focus()">
    {{ t('skipContent') }}
  </a>
  <header class="site-header">
    <div class="wrap topbar">
      <RouterLink class="brand" :to="{ name: 'home' }" :aria-label="t('homeLink')">
        <span class="brand-icon"><Dumbbell :size="21" :stroke-width="2.4" /></span>
        <span>Gym<span class="brand-accent">etrix</span></span>
      </RouterLink>
      <div class="header-actions">
        <span class="local-label"><HardDrive :size="15" /> {{ t('localJournal') }}</span>
        <BackupDialog />
        <SettingsDialog />
      </div>
    </div>
  </header>

  <main id="main-content" ref="main" class="wrap main-content" tabindex="-1">
    <p v-if="storageError" class="form-error storage-error" role="alert">{{ t('storageRead') }}</p>
    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </main>
</template>
