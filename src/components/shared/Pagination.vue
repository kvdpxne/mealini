<script setup lang="ts">
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {ChevronLeft, ChevronRight} from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  page: number
  totalPages: number
  pageSize: number
  total: number
  pageSizeOptions?: number[]
}>(), {
  pageSizeOptions: () => [10, 20, 50],
})

const emit = defineEmits<{
  (e: 'update:page', v: number): void
  (e: 'update:pageSize', v: number): void
}>()

const {t} = useI18n()
const minPageSize = computed(() => Math.min(...props.pageSizeOptions))
const visible = computed(() => props.total > minPageSize.value)
const countLabel = computed(() => t('pagination.countLabel', { n: props.total }))

const pageNumbers = computed<(number | '...')[]>(() => {
  const total = props.totalPages
  const current = props.page
  if (total <= 7) return Array.from({length: total}, (_, i) => i + 1)

  const pages: (number | '...')[] = [1]
  if (current > 3) pages.push('...')
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let i = start; i <= end; i++) pages.push(i)
  if (current < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

function goTo(p: number | '...') {
  if (typeof p === 'number') emit('update:page', p)
}

function handleSize(e: Event) {
  emit('update:pageSize', Number((e.target as HTMLSelectElement).value))
}
</script>

<template>
  <nav v-if="visible" class="pagination" :aria-label="t('pagination.ariaLabel')">
    <span class="count">{{ countLabel }}</span>
    <div v-if="totalPages > 1" class="pager">
      <button class="nav-btn" :disabled="page === 1" :aria-label="t('pagination.prev')"
              @click="emit('update:page', page - 1)">
        <ChevronLeft :size="16"/>
      </button>
      <button
        v-for="(p, i) in pageNumbers"
        :key="i"
        :class="['num', { active: p === page, dots: p === '...' }]"
        :disabled="p === '...'"
        :aria-current="p === page ? 'page' : undefined"
        @click="goTo(p)"
      >{{ p }}
      </button>
      <button class="nav-btn" :disabled="page === totalPages" :aria-label="t('pagination.next')"
              @click="emit('update:page', page + 1)">
        <ChevronRight :size="16"/>
      </button>
    </div>

    <label class="size">
      <span class="size-label">{{ t('pagination.perPage') }}</span>
      <select :value="pageSize" @change="handleSize">
        <option v-for="n in pageSizeOptions" :key="n" :value="n">{{ n }}</option>
      </select>
    </label>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e5e7eb;
  font-size: 0.85rem;
  color: #6b7280;
}

.count {
  font-variant-numeric: tabular-nums;
}

.pager {
  display: flex;
  align-items: center;
  gap: 0.15rem;
}

.nav-btn, .num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  height: 30px;
  padding: 0 0.5rem;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  color: #374151;
  font-variant-numeric: tabular-nums;
}

.nav-btn:hover:not(:disabled),
.num:hover:not(:disabled):not(.dots) {
  background: #f3f4f6;
}

.num.active {
  background: #0a7;
  color: #fff;
  border-color: #0a7;
  font-weight: 600;
}

.num.dots {
  cursor: default;
  color: #9ca3af;
}

.nav-btn:disabled, .num:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.size {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
}

.size select {
  padding: 0.25rem 0.4rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.8rem;
  background: #fff;
}

@media (max-width: 640px) {
  .pagination {
    justify-content: center;
    gap: 0.75rem;
  }

  .size-label {
    display: none;
  }
}
</style>