<script setup lang="ts">
import {Plus, X} from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  open: boolean
  label: string
  disabled?: boolean
}>(), {
  disabled: false,
})

const emit = defineEmits<{ (e: 'update:open', v: boolean): void }>()

function expand() {
  if (!props.disabled) emit('update:open', true)
}

function collapse() {
  emit('update:open', false)
}
</script>

<template>
  <Transition name="fade" mode="out-in">
    <button
      v-if="!open"
      key="trigger"
      type="button"
      class="trigger"
      :disabled="disabled"
      @click="expand"
    >
      <Plus :size="16"/>
      <span>{{ label }}</span>
    </button>

    <div v-else key="panel" class="panel">
      <div class="panel-head">
        <span class="panel-title">{{ label }}</span>
        <button
          type="button"
          class="close-btn"
          title="Zamknij"
          @click="collapse"
        >
          <X :size="16"/>
        </button>
      </div>
      <slot/>
    </div>
  </Transition>
</template>

<style scoped>
.trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  width: 100%;
  padding: 0.6rem 1rem;
  background: #f0fdf4;
  border: 1px dashed #86efac;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  color: #15803d;
  transition: background 0.15s, border-color 0.15s;
}

.trigger:hover:not(:disabled) {
  background: #dcfce7;
  border-color: #4ade80;
}

.trigger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.panel {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.panel-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #111;
}

.close-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #6b7280;
  padding: 0.3rem;
  border-radius: 4px;
  display: inline-flex;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #111;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (min-width: 768px) {
  .trigger {
    width: auto;
  }
}
</style>