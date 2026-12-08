<script setup lang="ts">
import {nextTick, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {X} from 'lucide-vue-next'

const props = defineProps<{
  visible: boolean
  title: string
  initialName?: string
  submitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'save', name: string): void
  (e: 'close'): void
}>()
const {t} = useI18n()
const name = ref('')
const inputEl = ref<HTMLInputElement | null>(null)

watch(
  () => props.visible,
  async (v) => {
    if (!v) return
    name.value = props.initialName ?? ''
    await nextTick()
    inputEl.value?.focus()
    inputEl.value?.select()
  },
)

function submit() {
  const trimmed = name.value.trim()
  if (!trimmed) return
  emit('save', trimmed)
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="overlay" @click.self="emit('close')">
      <form class="dialog" @submit.prevent="submit">
        <header class="dialog-head">
          <h3>{{ title }}</h3>
          <button type="button" class="icon-btn" :title="t('sets.nameModal.close')" @click="emit('close')">
            <X :size="18"/>
          </button>
        </header>
        <label>
          {{ t('sets.nameModal.label') }}
          <input ref="inputEl" v-model="name" type="text" maxlength="60" required
                 :placeholder="t('sets.nameModal.placeholder')"/>
        </label>
        <div class="actions">
          <button type="button" class="secondary" @click="emit('close')">{{ t('common.cancel') }}</button>
          <button type="submit" class="primary" :disabled="submitting || !name.trim()">
            {{ submitting ? t('common.saving') : t('common.save') }}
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

.icon-btn:hover {
  background: #f3f4f6;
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

.secondary:hover {
  background: #f3f4f6;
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