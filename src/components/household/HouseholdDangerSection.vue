<script setup lang="ts">
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {useRouter} from 'vue-router'
import {storeToRefs} from 'pinia'
import {LogOut} from 'lucide-vue-next'
import {useHouseholdStore} from '@/stores/household.store'
import {useAuthStore} from '@/stores/auth.store'
import {useConfirmStore} from '@/stores/confirm.store'
import {useAsyncAction} from '@/composables/useAsyncAction'
import {HOUSEHOLD_MEMBERSHIP_LIMIT} from '@/lib/limits'

const {t} = useI18n()
const householdStore = useHouseholdStore()
const authStore = useAuthStore()
const confirm = useConfirmStore()
const router = useRouter()
const {members} = storeToRefs(householdStore)
const {run} = useAsyncAction()

const isLastMember = computed(() => members.value.length <= 1)

async function handleLeave() {
  if (!authStore.householdId) return
  const ok = await confirm.ask(
    isLastMember.value ? t('household.danger.leaveLastMessage') : t('household.danger.leaveOtherMessage'),
    isLastMember.value ? t('household.danger.leaveLastTitle') : t('household.danger.leaveOtherTitle'),
  )
  if (!ok) return
  const result = await run(async () => {
    await householdStore.leave(authStore.householdId!)
    return true as const
  }, {success: t('household.danger.leaveSuccess')})
  if (result) await router.push('/onboarding')
}
</script>

<template>
  <section class="card danger">
    <h2>{{ t('household.danger.heading') }}</h2>
    <p class="hint">
      {{ isLastMember ? t('household.danger.lastMember') : t('household.danger.otherMembers') }}
    </p>
    <p class="hint limit-hint">{{ t('household.danger.limitHint', {limit: HOUSEHOLD_MEMBERSHIP_LIMIT}) }}</p>
    <button class="danger-btn" @click="handleLeave">
      <LogOut :size="16"/>
      <span>{{ t('household.danger.leaveButton') }}</span>
    </button>
  </section>
</template>

<style scoped>
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1.25rem 1.5rem;
}

.card.danger {
  border-color: #fecaca;
}

.card h2 {
  margin: 0 0 0.75rem;
  font-size: 1.05rem;
  color: #111;
}

.hint {
  font-size: 0.85rem;
  color: #6b7280;
  margin: 0 0 0.75rem;
  line-height: 1.45;
}

.danger-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.5rem 1rem;
  background: #dc2626;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.danger-btn:hover {
  background: #b91c1c;
}

.limit-hint {
  margin-top: -0.25rem;
  font-size: 0.8rem;
  color: #9ca3af;
}
</style>