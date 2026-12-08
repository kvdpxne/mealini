<script setup lang="ts">
import {ref} from 'vue'
import {RouterLink, useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {useAuthStore} from '@/stores/auth.store'
import GoogleButton from './GoogleButton.vue'

const authStore = useAuthStore()
const router = useRouter()
const {t} = useI18n()
const email = ref('')
const password = ref('')
const localError = ref<string | null>(null)

async function handleSubmit() {
  localError.value = null
  try {
    await authStore.signIn(email.value, password.value)
    await router.push('/')
  } catch (e) {
    localError.value = e instanceof Error ? e.message : t('errors.generic')
  }
}
</script>

<template>
  <form class="auth-form" @submit.prevent="handleSubmit">
    <GoogleButton/>
    <div class="divider"><span>{{ t('auth.oauth.or') }}</span></div>

    <h2>{{ t('auth.login.title') }}</h2>
    <label>
      {{ t('auth.login.email') }}
      <input v-model="email" type="email" required autocomplete="email"/>
    </label>
    <label>
      {{ t('auth.login.password') }}
      <input v-model="password" type="password" required autocomplete="current-password"/>
    </label>
    <p v-if="localError" class="error">{{ localError }}</p>
    <button type="submit" :disabled="authStore.loading">
      {{ authStore.loading ? t('auth.login.submitting') : t('auth.login.submit') }}
    </button>
    <RouterLink to="/forgot-password" class="forgot">
      {{ t('auth.login.forgotPassword') }}
    </RouterLink>
  </form>
</template>

<style scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 320px;
}

.auth-form label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.9rem;
}

.auth-form input {
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.auth-form button {
  padding: 0.6rem;
  cursor: pointer;
}

.error {
  color: #c00;
  font-size: 0.85rem;
}

.forgot {
  font-size: 0.85rem;
  color: #0a7;
  text-align: center;
  margin-top: 0.25rem;
}

.divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #9ca3af;
  font-size: 0.8rem;
  margin: 0.25rem 0;
}

.divider::before, .divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}
</style>