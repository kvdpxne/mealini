<script setup lang="ts">
import {LogOut, Refrigerator} from 'lucide-vue-next'
import {RouterLink, useRouter} from 'vue-router'
import {useAuthStore} from '@/stores/auth.store'
import {useProfileStore} from '@/stores/profile.store'
import Avatar from '@/components/shared/Avatar.vue'
import LanguageSwitcher from '@/components/shared/LanguageSwitcher.vue'
import {useDisplayName} from '@/composables/useDisplayName'

const displayName = useDisplayName()
const authStore = useAuthStore()
const profileStore = useProfileStore()
const router = useRouter()

async function handleLogout() {
  await authStore.signOut()
  await router.push('/login')
}
</script>

<template>
  <header class="app-header">
    <div class="inner">
      <RouterLink to="/" class="brand">
        <Refrigerator :size="22"/>
        <span>Mealini</span>
      </RouterLink>

      <nav class="nav">
        <RouterLink to="/" active-class="active">{{ $t('nav.fridge') }}</RouterLink>
        <RouterLink to="/shopping" active-class="active">{{ $t('nav.shopping') }}</RouterLink>
        <RouterLink to="/recipes" active-class="active">{{ $t('nav.recipes') }}</RouterLink>
        <RouterLink to="/household" active-class="active">{{ $t('nav.household') }}</RouterLink>
        <RouterLink to="/account" active-class="active">{{ $t('nav.account') }}</RouterLink>
      </nav>

      <LanguageSwitcher/>

      <div class="user">
        <Avatar
          :avatar-id="profileStore.profile?.avatar_id"
          :name="displayName(profileStore.profile ?? authStore.user)"
          size="sm"
        />
        <span class="name" :title="authStore.user?.email ?? undefined">
          {{ displayName(profileStore.profile ?? authStore.user) }}
        </span>
        <button class="logout" :title="$t('nav.logout')" @click="handleLogout">
          <LogOut :size="16"/>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: #1f2937;
  color: #fff;
  position: sticky;
  top: 0;
  z-index: 50;
}

.inner {
  display: flex;
  align-items: center;
  gap: 2rem;
  max-width: 960px;
  margin: 0 auto;
  padding: 0.75rem 1.5rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  font-size: 1.05rem;
}

.nav {
  display: flex;
  gap: 0.25rem;
  flex: 1;
}

.nav a {
  color: #d1d5db;
  text-decoration: none;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  font-size: 0.9rem;
}

.nav a.active {
  color: #fff;
  background: #374151;
}

.nav a:hover:not(.active) {
  color: #fff;
}

.user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.name {
  font-size: 0.85rem;
  color: #d1d5db;
  opacity: 0.85;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.logout {
  background: transparent;
  border: 1px solid #4b5563;
  color: #e5e7eb;
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
}

.logout:hover {
  background: #374151;
}

@media (max-width: 768px) {
  .app-header {
    display: none;
  }
}
</style>