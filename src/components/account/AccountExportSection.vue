<script setup lang="ts">
import {ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {Download, Shield} from 'lucide-vue-next'
import {exportService} from '@/services/export.service'
import {downloadJson} from '@/lib/download'
import {useAsyncAction} from '@/composables/useAsyncAction'

const {t} = useI18n()
const {run} = useAsyncAction()
const downloading = ref(false)

async function handleDownload() {
  downloading.value = true
  try {
    await run(async () => {
      const payload = await exportService.exportAll()
      const date = new Date().toISOString().slice(0, 10)
      downloadJson(payload, `mealini-export-${date}.json`)
      return true as const
    }, {success: t('account.export.success')})
  } finally {
    downloading.value = false
  }
}
</script>

<template>
  <section class="card">
    <h2>{{ t('account.export.heading') }}</h2>
    <p class="hint">{{ t('account.export.hint') }}</p>
    <button class="download-btn" :disabled="downloading" @click="handleDownload">
      <Download :size="16"/>
      <span>{{ downloading ? t('account.export.downloading') : t('account.export.button') }}</span>
    </button>
    <p class="meta">
      <Shield :size="12"/>
      <span>{{ t('account.export.meta') }}</span>
    </p>
  </section>
</template>

<style scoped>
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1.5rem;
}

.card h2 {
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
}

.hint {
  font-size: 0.85rem;
  color: #6b7280;
  margin: 0 0 1rem;
  line-height: 1.5;
}

.download-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 1rem;
  background: #0a7;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
}

.download-btn:hover:not(:disabled) {
  background: #086;
}

.download-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.meta {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  color: #9ca3af;
  margin: 0.75rem 0 0;
}
</style>