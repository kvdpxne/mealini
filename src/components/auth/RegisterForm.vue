<script setup lang="ts">
import {ref} from 'vue'
import {useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {useAuthStore} from '@/stores/auth.store'
import GoogleButton from './GoogleButton.vue'

const authStore = useAuthStore()
const router = useRouter()
const {t} = useI18n()
const email = ref('')
const password = ref('')
const localError = ref<string | null>(null)
const info = ref<string | null>(null)

async function handleSubmit() {
  localError.value = null
  info.value = null
  try {
    await authStore.signUp(email.value, password.value)
    if (authStore.session) {
      await router.push('/onboarding')
    } else {
      info.value = t('auth.register.checkEmail')
    }
  } catch (e) {
    localError.value = e instanceof Error ? e.message : t('errors.generic')
  }
}
</script>

<template>
  <form class="auth-form" @submit.prevent="handleSubmit">
    <GoogleButton/>
    <div class="divider"><span>{{ t('auth.oauth.or') }}</span></div>

    <h2>{{ t('auth.register.title') }}</h2>
    <label>
      {{ t('auth.register.email') }}
      <input v-model="email" type="email" required autocomplete="email"/>
    </label>
    <label>
      {{ t('auth.register.password') }}
      <input v-model="password" type="password" required minlength="6" autocomplete="new-password"/>
    </label>
    <p v-if="localError" class="error">{{ localError }}</p>
    <p v-if="info" class="info">{{ info }}</p>
    <button type="submit" :disabled="authStore.loading">
      {{ authStore.loading ? t('auth.register.submitting') : t('auth.register.submit') }}
    </button>
  </form>
</template>