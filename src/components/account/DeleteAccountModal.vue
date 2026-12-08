<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {useRouter} from 'vue-router'
import {AlertTriangle, X} from 'lucide-vue-next'
import {storeToRefs} from 'pinia'
import {useAuthStore} from '@/stores/auth.store'
import {useHouseholdStore} from '@/stores/household.store'
import {useAsyncAction} from '@/composables/useAsyncAction'

const props = defineProps<{ visible: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const {t} = useI18n()
const authStore = useAuthStore()
const householdStore = useHouseholdStore()
const router = useRouter()
const {run} = useAsyncAction()
const {members} = storeToRefs(householdStore)

const confirmText = ref('')
const error = ref<string | null>(null)
const submitting = ref(false)

const requiredPhrase = computed(() => t('account.danger.modal.confirmPhrase'))
const isLastMember = computed(() => members.value.length <= 1)

watch(() => props.visible, (v) => {
  if (v) {
    confirmText.value = '';
    error.value = null
  }
})

async function handleDelete() {
  error.value = null
  if (confirmText.value !== requiredPhrase.value) {
    error.value = t('account.danger.modal.mismatchError', {phrase: requiredPhrase.value})
    return
  }

  submitting.value = true
  const result = await run(async () => {
    await authStore.deleteAccount()
    return true as const
  })

  if (result) {
    await router.push('/login')
    emit('close')
  } else {
    error.value = t('account.danger.modal.failed')
  }
  submitting.value = false
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="overlay" @click.self="emit('close')">
      <div class="dialog" role="dialog" aria-modal="true">
        <header class="dialog-head">
          <AlertTriangle :size="22" class="icon-danger"/>
          <h3>{{ t('account.danger.modal.title') }}</h3>
          <button type="button" class="icon-btn" @click="emit('close')">
            <X :size="18"/>
          </button>
        </header>

        <div class="warning">
          <p><strong>{{ t('account.danger.modal.warningTitle') }}</strong></p>
          <ul>
            <li>{{ t('account.danger.modal.itemProfile') }}</li>
            <li>{{ t('account.danger.modal.itemEmail') }}</li>
            <li>{{ t('account.danger.modal.itemMemberships') }}</li>
            <li v-if="isLastMember">{{ t('account.danger.modal.itemLastMember') }}</li>
            <li v-else>{{ t('account.danger.modal.itemOtherMembers') }}</li>
          </ul>
        </div>

        <label>
          {{ t('account.danger.modal.confirmLabel', {phrase: requiredPhrase}) }}
          <input v-model="confirmText" type="text" autocomplete="off"
                 :placeholder="t('account.danger.modal.confirmPlaceholder', { phrase: requiredPhrase })"
                 @keyup.enter="handleDelete"/>
        </label>

        <p v-if="error" class="error">{{ error }}</p>

        <div class="actions">
          <button type="button" class="secondary" @click="emit('close')">{{ t('account.danger.modal.cancel') }}</button>
          <button type="button" class="danger" :disabled="confirmText !== requiredPhrase || submitting"
                  @click="handleDelete">
            {{ submitting ? t('account.danger.modal.submitting') : t('account.danger.modal.submit') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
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
  max-width: 480px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
}

.dialog-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.dialog-head h3 {
  margin: 0;
  flex: 1;
  font-size: 1.15rem;
  color: #b91c1c;
}

.icon-danger {
  color: #dc2626;
  flex-shrink: 0;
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

.warning {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 0.85rem 1rem;
  font-size: 0.9rem;
  color: #7f1d1d;
}

.warning p {
  margin: 0 0 0.5rem;
}

.warning ul {
  margin: 0;
  padding-left: 1.25rem;
}

.warning li {
  margin: 0.15rem 0;
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.85rem;
  color: #374151;
}

label code {
  background: #f3f4f6;
  padding: 0.1rem 0.35rem;
  border-radius: 3px;
  font-size: 0.85em;
}

input {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
}

input:focus {
  outline: 2px solid #dc2626;
  outline-offset: -1px;
  border-color: transparent;
}

.error {
  color: #b91c1c;
  font-size: 0.85rem;
  margin: 0;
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

.danger {
  background: #dc2626;
  color: #fff;
}

.danger:hover:not(:disabled) {
  background: #b91c1c;
}

.danger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>