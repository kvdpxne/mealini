<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {Check, Clock, Copy, Link2, Trash2, X} from 'lucide-vue-next'
import {useShareListModal} from '@/composables/useShareListModal'
import {useToastStore} from '@/stores/toast.store'

const props = defineProps<{ visible: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const {t, d} = useI18n()
const toast = useToastStore()

const {ttlHours, generatedUrl, activeShares, generating, loadActive, generate, revoke, reset} = useShareListModal()
const copied = ref(false)

const ttlOptions = computed(() => [
  {value: 1, label: t('shareList.ttl.1h')},
  {value: 6, label: t('shareList.ttl.6h')},
  {value: 24, label: t('shareList.ttl.24h')},
  {value: 72, label: t('shareList.ttl.3d')},
  {value: 168, label: t('shareList.ttl.7d')},
])

watch(
  () => props.visible,
  async (v) => {
    if (v) {
      reset();
      await loadActive()
    }
  },
  {immediate: true},
)

async function handleCopy() {
  if (!generatedUrl.value) return
  try {
    await navigator.clipboard.writeText(generatedUrl.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    toast.show(t('shareList.toasts.copyFailed'), 'error')
  }
}

function formatExpiry(iso: string): string {
  return d(new Date(iso), 'short')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="overlay" @click.self="emit('close')">
      <div class="dialog">
        <header class="dialog-head">
          <Link2 :size="20"/>
          <h3>{{ t('shareList.title') }}</h3>
          <button class="icon-btn" @click="emit('close')">
            <X :size="18"/>
          </button>
        </header>

        <p class="hint">{{ t('shareList.hint') }}</p>

        <div v-if="!generatedUrl" class="generate-section">
          <label>
            <Clock :size="14"/>
            {{ t('shareList.validFor') }}
            <select v-model.number="ttlHours">
              <option v-for="o in ttlOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </label>
          <button class="primary" :disabled="generating" @click="generate">
            {{ generating ? t('shareList.generating') : t('shareList.generate') }}
          </button>
        </div>

        <div v-else class="result-section">
          <p class="success">{{ t('shareList.ready') }}</p>
          <div class="link-row">
            <input :value="generatedUrl" readonly/>
            <button class="icon-text" @click="handleCopy">
              <Check v-if="copied" :size="16"/>
              <Copy v-else :size="16"/>
              <span>{{ copied ? t('shareList.copied') : t('shareList.copy') }}</span>
            </button>
          </div>
          <button class="secondary" @click="reset">{{ t('shareList.regenerate') }}</button>
        </div>

        <section v-if="activeShares.length > 0" class="active-shares">
          <h4>{{ t('shareList.activeTitle') }}</h4>
          <ul>
            <li v-for="s in activeShares" :key="s.id">
              <code>{{ s.token_prefix }}…</code>
              <span class="expiry">{{ t('shareList.expiresAt', {date: formatExpiry(s.expires_at)}) }}</span>
              <button class="icon-btn danger" :title="t('shareList.revoke')" @click="revoke(s.id, s.token_prefix)">
                <Trash2 :size="14"/>
              </button>
            </li>
          </ul>
        </section>

        <p class="note">{{ t('shareList.note') }}</p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  padding: 1rem;
}

.dialog {
  background: #fff;
  border-radius: 10px;
  padding: 1.5rem;
  max-width: 520px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-height: 85vh;
  overflow-y: auto;
}

.dialog-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.dialog-head h3 {
  margin: 0;
  flex: 1;
  font-size: 1.1rem;
}

.icon-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #6b7280;
  padding: 0.25rem;
  border-radius: 4px;
}

.icon-btn.danger:hover {
  background: #fef2f2;
  color: #dc2626;
}

.hint {
  font-size: 0.85rem;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
}

.generate-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.generate-section label {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: #374151;
}

.generate-section select {
  padding: 0.35rem 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.85rem;
}

.primary {
  padding: 0.55rem 1rem;
  background: #0a7;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
}

.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.result-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 8px;
}

.success {
  font-size: 0.85rem;
  color: #14532d;
  margin: 0;
}

.link-row {
  display: flex;
  gap: 0.35rem;
}

.link-row input {
  flex: 1;
  padding: 0.4rem 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-family: ui-monospace, monospace;
  font-size: 0.8rem;
}

.icon-text {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.4rem 0.75rem;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
}

.icon-text:hover {
  background: #f9fafb;
}

.secondary {
  background: transparent;
  border: 1px solid #d1d5db;
  padding: 0.4rem 0.85rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  align-self: flex-start;
}

.secondary:hover {
  background: #f3f4f6;
}

.active-shares h4 {
  font-size: 0.9rem;
  margin: 0 0 0.5rem;
  color: #374151;
}

.active-shares ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.active-shares li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.65rem;
  background: #f9fafb;
  border-radius: 6px;
}

.active-shares code {
  font-size: 0.8rem;
  color: #111;
}

.expiry {
  flex: 1;
  font-size: 0.75rem;
  color: #6b7280;
}

.note {
  font-size: 0.75rem;
  color: #9ca3af;
  margin: 0;
  line-height: 1.45;
}
</style>