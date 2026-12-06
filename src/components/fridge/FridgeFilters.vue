<script setup lang="ts">
import {computed, ref} from 'vue'
import {ArrowUpDown, SlidersHorizontal, X} from 'lucide-vue-next'
import type {ExpiryFilter, FridgeSort, ProductCategoryFilter} from '@/composables/useFridgeItems'
import {PRODUCT_CATEGORIES} from '@/lib/productCategories'

const props = defineProps<{
  search: string
  expiryFilter: ExpiryFilter
  productCategory: ProductCategoryFilter
  sort: FridgeSort
}>()

const emit = defineEmits<{
  (e: 'update:search', value: string): void
  (e: 'update:expiryFilter', value: ExpiryFilter): void
  (e: 'update:productCategory', value: ProductCategoryFilter): void
  (e: 'update:sort', value: FridgeSort): void
}>()

const filtersOpen = ref(false)

const expiryOptions: { value: ExpiryFilter; label: string }[] = [
  {value: 'all', label: 'Wszystkie'},
  {value: 'expired', label: 'Przeterminowane'},
  {value: 'expiring', label: 'Wkrótce'},
  {value: 'fresh', label: 'Świeże'},
  {value: 'no-date', label: 'Bez daty'},
]

const categoryOptions: { value: ProductCategoryFilter; label: string }[] = [
  {value: 'all', label: 'Wszystkie'},
  ...PRODUCT_CATEGORIES,
  {value: 'uncategorized', label: 'Bez kategorii'},
]

const sortOptions: { value: FridgeSort; label: string }[] = [
  {value: 'name-asc', label: 'A–Z'},
  {value: 'name-desc', label: 'Z–A'},
  {value: 'created-desc', label: 'Od najnowszych'},
  {value: 'created-asc', label: 'Od najstarszych'},
]

const activeFilterCount = computed(() => {
  let n = 0
  if (props.expiryFilter !== 'all') n++
  if (props.productCategory !== 'all') n++
  return n
})

function clearFilters() {
  emit('update:expiryFilter', 'all')
  emit('update:productCategory', 'all')
}
</script>

<template>
  <div class="fridge-filters">
    <h3 class="filters-heading">Znajdź i filtruj</h3>

    <div class="toolbar">
      <input
        :value="search"
        type="search"
        placeholder="Szukaj produktu…"
        class="search"
        @input="emit('update:search', ($event.target as HTMLInputElement).value)"
      />

      <button
        type="button"
        class="filter-btn"
        :class="{ active: filtersOpen || activeFilterCount > 0 }"
        @click="filtersOpen = !filtersOpen"
      >
        <SlidersHorizontal :size="14"/>
        <span>Filtry</span>
        <span v-if="activeFilterCount > 0" class="badge">{{ activeFilterCount }}</span>
      </button>

      <label class="sort-wrap" title="Sortuj">
        <ArrowUpDown :size="14" class="sort-icon"/>
        <select
          class="sort-select"
          :value="sort"
          @change="emit('update:sort', ($event.target as HTMLSelectElement).value as FridgeSort)"
        >
          <option v-for="o in sortOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </label>
    </div>

    <Transition name="expand">
      <div v-if="filtersOpen" class="filters-panel">
        <div class="filter-row">
          <span class="filter-label">Kategoria:</span>
          <div class="chips">
            <button
              v-for="c in categoryOptions"
              :key="c.value"
              class="chip"
              :class="{ active: productCategory === c.value }"
              @click="emit('update:productCategory', c.value)"
            >
              {{ c.label }}
            </button>
          </div>
        </div>

        <div class="filter-row">
          <span class="filter-label">Ważność:</span>
          <div class="chips">
            <button
              v-for="f in expiryOptions"
              :key="f.value"
              class="chip"
              :class="{ active: expiryFilter === f.value }"
              @click="emit('update:expiryFilter', f.value)"
            >
              {{ f.label }}
            </button>
          </div>
        </div>

        <div v-if="activeFilterCount > 0" class="clear-row">
          <button class="clear-btn" @click="clearFilters">
            <X :size="12"/>
            <span>Wyczyść filtry</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fridge-filters {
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

.filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.5rem 0.75rem;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  color: #374151;
  white-space: nowrap;
}

.filter-btn:hover {
  background: #f9fafb;
}

.filter-btn.active {
  background: #f0fdf4;
  border-color: #86efac;
  color: #15803d;
}

.badge {
  background: #0a7;
  color: #fff;
  font-size: 0.7rem;
  padding: 0.05rem 0.4rem;
  border-radius: 999px;
  font-weight: 600;
  line-height: 1.2;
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

.filters-panel {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.75rem;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.filter-row {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.filter-label {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-weight: 500;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.chip {
  background: #fff;
  border: 1px solid #e5e7eb;
  padding: 0.28rem 0.65rem;
  border-radius: 999px;
  font-size: 0.78rem;
  cursor: pointer;
  color: #374151;
  transition: background 0.15s, border-color 0.15s;
}

.chip:hover {
  background: #f3f4f6;
}

.chip.active {
  background: #1f2937;
  color: #fff;
  border-color: #1f2937;
}

.clear-row {
  display: flex;
  justify-content: flex-end;
  padding-top: 0.25rem;
  border-top: 1px solid #e5e7eb;
}

.clear-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  background: transparent;
  border: none;
  color: #dc2626;
  cursor: pointer;
  font-size: 0.78rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.clear-btn:hover {
  background: #fef2f2;
}

.expand-enter-active, .expand-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
  overflow: hidden;
}

.expand-enter-from, .expand-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (max-width: 640px) {
  .search {
    min-width: 100%;
  }

  .filter-btn, .sort-wrap {
    flex: 1;
    justify-content: center;
  }
}
</style>