<script setup lang="ts">
import {Globe} from 'lucide-vue-next'
import {useLocale} from '@/composables/useLocale'

const {locale, setLocale, supported, label} = useLocale()
</script>

<template>
  <label class="lang-switcher" :title="$t('lang.label')">
    <Globe :size="14" class="icon"/>
    <select
      :value="locale"
      :aria-label="$t('lang.label')"
      @change="setLocale(($event.target as HTMLSelectElement).value)"
    >
      <option v-for="code in supported" :key="code" :value="code">{{ label(code) }}</option>
    </select>
  </label>
</template>

<style scoped>
.lang-switcher {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid #4b5563;
  border-radius: 6px;
  cursor: pointer;
  color: #e5e7eb;
  background: transparent;
}

.lang-switcher:hover {
  background: #374151;
}

.icon {
  color: #9ca3af;
  flex-shrink: 0;
}

.lang-switcher select {
  appearance: none;
  background: transparent;
  border: none;
  color: inherit;
  font-size: 0.8rem;
  cursor: pointer;
  outline: none;
  padding-right: 0.25rem;
  font-family: inherit;
}

.lang-switcher select option {
  color: #111;
  background: #fff;
}
</style>