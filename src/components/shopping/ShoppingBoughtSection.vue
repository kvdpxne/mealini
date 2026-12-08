<script setup lang="ts">
import {toRef} from 'vue'
import {useI18n} from 'vue-i18n'
import {PackagePlus} from 'lucide-vue-next'
import ShoppingItemList from './ShoppingItemList.vue'
import Pagination from '@/components/shared/Pagination.vue'
import {usePagination} from '@/composables/usePagination'
import type {ShoppingListItem} from '@/types/database.types'

const props = defineProps<{
  bought: ShoppingListItem[]
  loading: boolean
  isOnline: boolean
  movingAll: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle', id: string): void
  (e: 'delete', id: string): void
  (e: 'move-to-fridge', id: string): void
  (e: 'move-all-bought'): void
  (e: 'clear'): void
  (e: 'update-name', id: string, name: string): void
  (e: 'update-quantity', id: string, quantity: number, unit: string): void
  (e: 'update-note', id: string, note: string | null): void
  (e: 'update-image', id: string, path: string | null): void
}>()

const {t} = useI18n()
const pagination = usePagination(toRef(props, 'bought'), {initialPageSize: 20})
const {
  paginated: paginatedBought,
  page: boughtPage,
  pageSize: boughtPageSize,
  total: boughtTotal,
  totalPages: boughtTotalPages,
  goTo: boughtGoTo,
  setPageSize: boughtSetPageSize,
} = pagination
</script>

<template>
  <section>
    <div class="section-head">
      <h2>{{ t('shopping.sections.bought') }} <span v-if="bought.length" class="count">({{ bought.length }})</span></h2>
      <div v-if="bought.length > 0" class="bulk-actions">
        <button class="secondary" :disabled="!isOnline || movingAll" @click="emit('move-all-bought')">
          <PackagePlus :size="16"/>
          <span>{{ movingAll ? t('shopping.bought.moving') : t('shopping.bought.moveToFridge') }}</span>
        </button>
        <button class="secondary" :disabled="!isOnline" @click="emit('clear')">{{ t('shopping.bought.clear') }}</button>
      </div>
    </div>
    <ShoppingItemList
      :items="paginatedBought"
      :loading="loading"
      :disabled="!isOnline"
      :editable="true"
      empty-text=""
      @toggle="emit('toggle', $event)"
      @delete="emit('delete', $event)"
      @move-to-fridge="emit('move-to-fridge', $event)"
      @update-name="(id, name) => emit('update-name', id, name)"
      @update-quantity="(id, qty, unit) => emit('update-quantity', id, qty, unit)"
      @update-note="(id, note) => emit('update-note', id, note)"
      @update-image="(id, path) => emit('update-image', id, path)"
    />
    <Pagination
      :page="boughtPage"
      :total-pages="boughtTotalPages"
      :page-size="boughtPageSize"
      :total="boughtTotal"
      @update:page="boughtGoTo"
      @update:page-size="boughtSetPageSize"
    />
  </section>
</template>