<script setup lang="ts">
import {type Component, onMounted, onUnmounted, ref} from 'vue'
import {MoreHorizontal} from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  label: string
  icon?: Component | null
  align?: 'left' | 'right'
}>(), {
  icon: null,
  align: 'right',
})

const open = ref(false)
const wrapper = ref<HTMLElement | null>(null)

function toggle() {
  open.value = !open.value
}

function close() {
  open.value = false
}

function handleClickOutside(e: MouseEvent) {
  if (!wrapper.value) return
  if (!wrapper.value.contains(e.target as Node)) close()
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) close()
}

function handlePanelClick(e: MouseEvent) {
  // Zamykamy po kliknięciu w akcję (button lub link), ale nie w disabled
  const target = (e.target as HTMLElement).closest('button, a')
  if (target && !(target as HTMLButtonElement).disabled) close()
}

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
})
onUnmounted(() => {
  document.removeEventListener('mousedown', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div ref="wrapper" class="dropdown">
    <button
      type="button"
      class="trigger"
      :aria-label="label"
      :title="label"
      aria-haspopup="true"
      :aria-expanded="open"
      @click="toggle"
    >
      <component :is="icon ?? MoreHorizontal" :size="18"/>
    </button>
    <div
      v-if="open"
      class="panel"
      :class="`panel--${align}`"
      role="menu"
      @click="handlePanelClick"
    >
      <slot/>
    </div>
  </div>
</template>

<style scoped>
.dropdown {
  position: relative;
  display: inline-flex;
}

.trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  color: #6b7280;
  transition: background 0.15s, color 0.15s;
}

.trigger:hover {
  background: #f3f4f6;
  color: #111;
}

.trigger:focus-visible {
  outline: 2px solid #0a7;
  outline-offset: 2px;
}

.trigger[aria-expanded='true'] {
  background: #f3f4f6;
  color: #111;
  border-color: #d1d5db;
}

.panel {
  position: absolute;
  top: calc(100% + 4px);
  min-width: 200px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  padding: 0.35rem;
  z-index: 50;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.panel--right {
  right: 0;
}

.panel--left {
  left: 0;
}
</style>