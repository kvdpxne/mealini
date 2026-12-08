<script setup lang="ts">
import {ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {X} from 'lucide-vue-next'
import {useShoppingSetsStore} from '@/stores/shoppingSets.store'
import {useAuthStore} from '@/stores/auth.store'
import {useShoppingStore} from '@/stores/shopping.store'
import {useAsyncAction} from '@/composables/useAsyncAction'
import {LIMITS} from '@/lib/validation'

const props = defineProps<{ visible: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const {t} = useI18n()
const setsStore = useShoppingSetsStore()
const authStore = useAuthStore()
const shoppingStore = useShoppingStore()
const {run} = useAsyncAction()
const name = ref('')
const submitting = ref(false)

watch(() => props.visible, (v) => {
  if (v) name.value = ''
})

async function handleSave() {
  if (!authStore.householdId || !name.value.trim()) return
  submitting.value = true
  const result = await run(async () => {
    await setsStore.saveCurrentList(authStore.householdId!, name.value)
    return true as const
  }, {success: t('sets.toasts.saved')})
  submitting.value = false
  if (result) emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="overlay" @click.self="emit('close')">
      <form class="dialog" @submit.prevent="handleSave">
        <header class="dialog-head">
          <h3>{{ t('sets.saveModal.title') }}</h3>
          <button type="button" class="icon-btn" @click="emit('close')">
            <X :size="18"/>
          </button>
        </header>
        <p class="hint">{{ t('sets.saveModal.hint', {n: shoppingStore.toBuy.length}) }}</p>
        <label>
          {{ t('sets.saveModal.label') }}
          <input v-model="name" type="text" :maxlength="LIMITS.householdName" required autofocus
                 :placeholder="t('sets.saveModal.placeholder')"/>
        </label>
        <div class="actions">
          <button type="button" class="secondary" @click="emit('close')">{{ t('common.cancel') }}</button>
          <button type="submit" class="primary" :disabled="submitting || !name.trim()">
            {{ submitting ? t('common.saving') : t('sets.saveModal.submit') }}
          </button>
        </div>
      </form>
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
  max-width: 420px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.dialog-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-head h3 {
  margin: 0;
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

.hint {
  margin: 0;
  font-size: 0.85rem;
  color: #6b7280;
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: #374151;
}

input {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.actions button {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  border: 1px solid transparent;
  font-size: 0.9rem;
}

.secondary {
  background: transparent;
  border-color: #d1d5db;
}

.primary {
  background: #0a7;
  color: #fff;
}

.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>