<script setup lang="ts">
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {ArrowUpDown} from 'lucide-vue-next'
import type {ShoppingSort} from '@/composables/useShoppingItems'

defineProps<{ search: string; sort: ShoppingSort }>()

const emit = defineEmits<{
  (e: 'update:search', v: string): void
  (e: 'update:sort', v: ShoppingSort): void
}>()
const {t} = useI18n()

const sortOptions = computed<{ value: ShoppingSort; label: string }[]>(() => [
  { value: 'name-asc', label: t('sort.nameAsc') },
  { value: 'name-desc', label: t('sort.nameDesc') },
  { value: 'created-desc', label: t('sort.createdDesc') },
  { value: 'created-asc', label: t('sort.createdAsc') },
])
</script>

<template>
  <div class="shopping-filters">
    <h3 class="filters-heading">{{ t('shopping.filters.heading') }}</h3>
    <div class="toolbar">
      <input
        :value="search"
        type="search"
        :placeholder="t('shopping.filters.search')"
        class="search"
        @input="emit('update:search', ($event.target as HTMLInputElement).value)"
      />
      <label class="sort-wrap" :title="t('common.sort')">
        <ArrowUpDown :size="14" class="sort-icon"/>
        <select
          class="sort-select"
          :value="sort"
          @change="emit('update:sort', ($event.target as HTMLSelectElement).value as ShoppingSort)">
          <option v-for="o in sortOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </label>
    </div>
  </div>
</template>

<style scoped>
.shopping-filters {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin: 1rem 0 0.75rem;
}

.filters-heading {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.toolbar {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.search {
  flex: 1;
  min-width: 160px;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
}

.sort-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0 0.6rem;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
}

.sort-icon {
  color: #6b7280;
  flex-shrink: 0;
}

.sort-select {
  appearance: none;
  background: transparent;
  border: none;
  padding: 0.5rem 1.1rem 0.5rem 0;
  font-size: 0.85rem;
  color: #374151;
  cursor: pointer;
  outline: none;
  background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0 center;
  font-family: inherit;
}

@media (max-width: 640px) {
  .search {
    min-width: 100%;
  }

  .sort-wrap {
    flex: 1;
    justify-content: center;
  }
}
</style>