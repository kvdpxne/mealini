<script setup lang="ts">
import type {Component} from 'vue'
import {RouterLink} from 'vue-router'

withDefaults(defineProps<{
  icon?: Component | null
  disabled?: boolean
  to?: string
}>(), {
  icon: null,
  disabled: false,
  to: undefined,
})

const emit = defineEmits<{ (e: 'click'): void }>()
</script>

<template>
  <RouterLink v-if="to" :to="to" class="item" role="menuitem">
    <component :is="icon" v-if="icon" :size="14"/>
    <span><slot/></span>
  </RouterLink>
  <button
    v-else
    type="button"
    class="item"
    role="menuitem"
    :disabled="disabled"
    @click="emit('click')"
  >
    <component :is="icon" v-if="icon" :size="14"/>
    <span><slot/></span>
  </button>
</template>

<style scoped>
.item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: transparent;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.85rem;
  color: #374151;
  text-align: left;
  text-decoration: none;
  font-family: inherit;
  white-space: nowrap;
}

.item:hover:not(:disabled) {
  background: #f3f4f6;
  color: #111;
}

.item:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.item span {
  flex: 1;
}
</style>