<script setup lang="ts">
import {ref} from 'vue'
import {RouterLink} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {useAuthStore} from '@/stores/auth.store'

const authStore = useAuthStore()
const {t} = useI18n()
const email = ref('')
const sent = ref(false)
const error = ref<string | null>(null)

async function handleSubmit() {
  error.value = null
  try {
    await authStore.resetPassword(email.value)
    sent.value = true
  } catch (e) {
    error.value = e instanceof Error ? e.message : t('errors.generic')
  }
}
</script>

<template>
  <div class="auth-page">
    <form v-if="!sent" class="auth-form" @submit.prevent="handleSubmit">
      <h2>{{ t('auth.forgotPassword.title') }}</h2>
      <p class="hint">{{ t('auth.forgotPassword.hint') }}</p>
      <label>
        {{ t('auth.forgotPassword.emailLabel') }}
        <input v-model="email" type="email" required autocomplete="email" autofocus/>
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <button type="submit" :disabled="authStore.loading">
        {{ authStore.loading ? t('auth.forgotPassword.submitting') : t('auth.forgotPassword.submit') }}
      </button>
      <RouterLink to="/login" class="back">{{ t('auth.forgotPassword.backToLogin') }}</RouterLink>
    </form>

    <div v-else class="auth-form">
      <h2>{{ t('auth.forgotPassword.checkInbox') }}</h2>
      <p class="hint">{{ t('auth.forgotPassword.checkInboxHint', {email}) }}</p>
      <RouterLink to="/login" class="back">{{ t('auth.forgotPassword.backToLogin') }}</RouterLink>
    </div>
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

.auth-form h2 {
  margin: 0;
}

.hint {
  font-size: 0.9rem;
  color: #4b5563;
  margin: 0;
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

.back {
  font-size: 0.85rem;
  color: #0a7;
  text-align: center;
  margin-top: 0.5rem;
}
</style>