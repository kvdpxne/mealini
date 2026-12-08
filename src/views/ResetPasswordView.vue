<script setup lang="ts">
import {ref} from 'vue'
import {useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {useAuthStore} from '@/stores/auth.store'
import {useToastStore} from '@/stores/toast.store'

const authStore = useAuthStore()
const toast = useToastStore()
const router = useRouter()
const {t} = useI18n()

const password = ref('')
const confirm = ref('')
const error = ref<string | null>(null)

async function handleSubmit() {
  error.value = null
  if (password.value.length < 6) {
    error.value = t('auth.resetPassword.minLengthError', {min: 6})
    return
  }
  if (password.value !== confirm.value) {
    error.value = t('auth.resetPassword.mismatchError')
    return
  }
  try {
    await authStore.updatePassword(password.value)
    toast.show(t('auth.resetPassword.success'), 'success')
    await authStore.signOut()
    await router.push('/login')
  } catch (e) {
    error.value = e instanceof Error ? e.message : t('errors.generic')
  }
}
</script>

<template>
  <div class="auth-page">
    <form class="auth-form" @submit.prevent="handleSubmit">
      <h2>{{ t('auth.resetPassword.title') }}</h2>
      <label>
        {{ t('auth.resetPassword.newPasswordLabel') }}
        <input v-model="password" type="password" required minlength="6" autocomplete="new-password" autofocus/>
      </label>
      <label>
        {{ t('auth.resetPassword.confirmPasswordLabel') }}
        <input v-model="confirm" type="password" required minlength="6" autocomplete="new-password"/>
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <button type="submit" :disabled="authStore.loading">
        {{ authStore.loading ? t('auth.resetPassword.submitting') : t('auth.resetPassword.submit') }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
  padding: 3rem 1rem;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 360px;
  width: 100%;
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.9rem;
}

input {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
}

button {
  padding: 0.6rem;
  background: #0a7;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
}

.error {
  color: #c00;
  font-size: 0.85rem;
}
</style>