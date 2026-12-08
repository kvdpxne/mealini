<script setup lang="ts">
import {computed, nextTick, ref} from 'vue'
import {useI18n} from 'vue-i18n'

const props = withDefaults(defineProps<{
  modelValue: string | number
  type?: 'text' | 'number'
  maxlength?: number
  min?: number
  step?: number
  suffix?: string
  disabled?: boolean
  emphasis?: boolean
  variant?: 'default' | 'muted' | 'note'
  placeholder?: string
  allowEmpty?: boolean
}>(), {
  type: 'text',
  disabled: false,
  emphasis: false,
  variant: 'default',
  allowEmpty: false,
})

const emit = defineEmits<{ (e: 'update', value: string | number): void }>()
const {n, t} = useI18n()

const editing = ref(false)
const draft = ref<string | number>(props.modelValue)
const inputEl = ref<HTMLInputElement | null>(null)

const isEmpty = computed(() => {
  const v = props.modelValue
  return v === '' || v === null || v === undefined
})

const displayText = computed(() => {
  if (isEmpty.value) return props.placeholder ?? t('common.emptyValue')
  const v = props.modelValue
  const rendered = props.type === 'number' && typeof v === 'number' ? n(v) : String(v)
  return props.suffix ? `${rendered} ${props.suffix}` : rendered
})

async function startEdit() {
  if (props.disabled) return
  draft.value = props.modelValue
  editing.value = true
  await nextTick()
  inputEl.value?.focus()
  if (props.type === 'text' && !isEmpty.value) inputEl.value?.select()
}

function commit() {
  if (!editing.value) return
  editing.value = false

  let next: string | number
  if (props.type === 'number') {
    const parsed = Number(draft.value)
    if (!Number.isFinite(parsed) || parsed <= 0) return
    next = parsed
  } else {
    const s = String(draft.value).trim()
    if (!s) {
      if (!props.allowEmpty) return
      next = ''
    } else {
      if (props.maxlength && s.length > props.maxlength) return
      next = s
    }
  }

  if (next === props.modelValue) return
  emit('update', next)
}

function cancel() {
  editing.value = false
}
</script>

<template>
  <span
    class="inline-edit"
    :class="[`inline-edit--${variant}`, { 'inline-edit--emphasis': emphasis }]"
  >
    <input
      v-if="editing"
      ref="inputEl"
      v-model="draft"
      :type="type"
      :maxlength="maxlength"
      :min="min"
      :step="step"
      class="inline-input"
      @blur="commit"
      @keyup.enter="commit"
      @keyup.esc="cancel"
    />
    <span
      v-else
      class="editable"
      :class="{
        'editable--disabled': disabled,
        'is-placeholder': isEmpty && !!placeholder,
      }"
      :title="disabled ? undefined : t('common.clickToEdit')"
      @click="startEdit"
    >
      {{ displayText }}
    </span>
  </span>
</template>

<style scoped>
.inline-edit {
  display: inline-flex;
  align-items: center;
}

.editable {
  cursor: pointer;
  border-bottom: 1px dashed transparent;
  padding: 0.05rem 0.15rem;
  border-radius: 3px;
  transition: border-color 0.15s, background 0.15s, opacity 0.15s;
}

.editable:hover:not(.editable--disabled) {
  border-bottom-color: #9ca3af;
  background: #f9fafb;
}

.editable--disabled {
  cursor: default;
}

.editable.is-placeholder {
  font-style: italic;
}

.inline-edit--emphasis .editable {
  font-weight: 600;
  color: #111;
}

.inline-edit--muted .editable {
  color: #6b7280;
  font-size: 0.9rem;
}

.inline-edit--note .editable {
  color: #6b7280;
  font-size: 0.8rem;
}

.inline-edit--note .editable.is-placeholder {
  opacity: 0.35;
}

.inline-edit--note .editable:hover:not(.editable--disabled) {
  opacity: 1;
}

.inline-input {
  width: 100px;
  min-width: 60px;
  padding: 0.15rem 0.35rem;
  font-size: inherit;
  font-family: inherit;
  font-weight: inherit;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background: #fff;
  color: #111;
}
</style>