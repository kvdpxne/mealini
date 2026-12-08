<script setup lang="ts">
import {ref} from 'vue'
import {useI18n} from 'vue-i18n'
import LoginForm from '@/components/auth/LoginForm.vue'
import RegisterForm from '@/components/auth/RegisterForm.vue'

const {t} = useI18n()
const mode = ref<'login' | 'register'>('login')
</script>

<template>
  <div class="login-view">
    <LoginForm v-if="mode === 'login'"/>
    <RegisterForm v-else/>
    <p class="switch">
      <template v-if="mode === 'login'">
        {{ t('auth.login.noAccount') }}
        <a href="#" @click.prevent="mode = 'register'">{{ t('auth.login.registerLink') }}</a>
      </template>
      <template v-else>
        {{ t('auth.register.hasAccount') }}
        <a href="#" @click.prevent="mode = 'login'">{{ t('auth.register.loginLink') }}</a>
      </template>
    </p>
  </div>
</template>