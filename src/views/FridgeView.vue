<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import {storeToRefs} from 'pinia'
import {useFridgeStore} from '@/stores/fridge.store'
import {useAuthStore} from '@/stores/auth.store'
import {useConfirmStore} from '@/stores/confirm.store'
import {useAsyncAction} from '@/composables/useAsyncAction'
import {
  useFridgeItems,
  type ExpiryFilter,
  type FridgeSort,
  type ProductCategoryFilter,
} from '@/composables/useFridgeItems'
import FridgeFilters from '@/components/fridge/FridgeFilters.vue'
import FridgeItemList from '@/components/fridge/FridgeItemList.vue'
import AddFridgeItemForm from '@/components/fridge/AddFridgeItemForm.vue'
import EditFridgeItemModal from '@/components/fridge/EditFridgeItemModal.vue'
import ErrorBanner from '@/components/shared/ErrorBanner.vue'
import {useRealtimePartnerToast} from '@/composables/useRealtimePartnerToast'
import {useOnlineStatus} from '@/composables/useOnlineStatus'
import type {FridgeItem} from '@/types/database.types'
import {useToastStore} from '@/stores/toast.store'
import {usePagination} from '@/composables/usePagination'
import Pagination from '@/components/shared/Pagination.vue'
import CollapsibleAdd from '@/components/shared/CollapsibleAdd.vue'


const fridgeStore = useFridgeStore()
const authStore = useAuthStore()
const confirm = useConfirmStore()
const {isOnline} = useOnlineStatus()
const {items, loading, error} = storeToRefs(fridgeStore)
const {run} = useAsyncAction()

const search = ref('')
const expiryFilter = ref<ExpiryFilter>('all')
const productCategory = ref<ProductCategoryFilter>('all')
const sort = ref<FridgeSort>('name-asc')

const {filteredSorted} = useFridgeItems(items, search, expiryFilter, productCategory, sort)

const editingItem = ref<FridgeItem | null>(null)
const showAddForm = ref(false)
const submitting = ref(false)
const toast = useToastStore()

const pagination = usePagination(filteredSorted, {
  initialPageSize: 20,
  resetKey: computed(() => `${search.value}|${expiryFilter.value}|${productCategory.value}`),
})

const {
  paginated: paginatedItems,
  page, pageSize, total: totalItems, totalPages,
  goTo, setPageSize,
} = pagination

async function initialFetch() {
  if (authStore.householdId) {
    await fridgeStore.fetchItems(authStore.householdId)
  }
}

async function realtimeRefresh() {
  if (authStore.householdId) {
    await fridgeStore.fetchItems(authStore.householdId, {silent: true})
  }
}

async function handleAdded() {
  // Nowy produkt mógł wylądować na innej stronie — wróć na 1
  pagination.reset()
}

async function handleSave(id: string, updates: Parameters<typeof fridgeStore.updateItem>[1]) {
  submitting.value = true
  const result = await run(
    () => fridgeStore.updateItem(id, updates),
    {success: 'Produkt zaktualizowany'},
  )
  submitting.value = false
  if (result) editingItem.value = null
}

async function handleDelete(id: string) {
  const ok = await confirm.ask('Usunąć ten produkt z lodówki?', 'Usuń produkt')
  if (!ok) return

  const deleted = await run(async () => {
    return await fridgeStore.deleteItem(id)
  })
  if (!deleted) return  // item nie istniał lub delete rzucił

  toast.showWithAction(
    `Usunięto: ${deleted.name}`,
    'info',
    {
      label: 'Cofnij',
      handler: () => handleUndoDelete(deleted),
    },
    5000,
  )
}

async function handleUndoDelete(item: FridgeItem) {
  await run(async () => {
    await fridgeStore.restoreItem(item)
    return true as const
  }, {success: 'Przywrócono produkt'})
}

async function handleMoveToShopping(id: string) {
  await run(
    () => fridgeStore.moveToShopping(id),
    {success: 'Przeniesiono na listę zakupów'},
  )
}

async function handleUpdateQuantity(id: string, quantity: number, unit: string) {
  await run(async () => {
    await fridgeStore.updateQuantity(id, quantity, unit)
    return true as const
  })
}

async function handleUpdateName(id: string, name: string) {
  await run(() => fridgeStore.updateName(id, name))
}

async function handleUpdateNote(id: string, note: string | null) {
  await run(async () => {
    await fridgeStore.updateNote(id, note)
    return true as const
  })
}

async function handleUpdateImage(id: string, path: string | null) {
  await run(async () => {
    await fridgeStore.updateImagePath(id, path)
    return true as const
  })
}

onMounted(async () => {
  if (isOnline.value) {
    await initialFetch()
  }
})

useRealtimePartnerToast<FridgeItem>(
  'fridge_items',
  (actor, name) => `${actor} dodał(a) do lodówki: ${name}`,
  {onChange: realtimeRefresh},
)
</script>

<template>
  <div class="fridge-view">
    <header class="page-head">
      <h1>Moja lodówka</h1>
      <p class="sub">
        Twoje produkty w jednym miejscu. Śledź terminy ważności, filtruj po
        kategorii i szybko dodawaj nowe.
      </p>
    </header>

    <CollapsibleAdd v-model:open="showAddForm" label="Dodaj produkt" :disabled="!isOnline">
      <AddFridgeItemForm @added="handleAdded"/>
    </CollapsibleAdd>

    <ErrorBanner v-if="error" :message="error" @dismiss="fridgeStore.clearError"/>

    <FridgeFilters
      v-model:search="search"
      v-model:expiry-filter="expiryFilter"
      v-model:product-category="productCategory"
      v-model:sort="sort"
    />

    <FridgeItemList
      :items="paginatedItems"
      :loading="loading"
      :disabled="!isOnline"
      @delete="handleDelete"
      @move-to-shopping="handleMoveToShopping"
      @update-quantity="handleUpdateQuantity"
      @update-name="handleUpdateName"
      @update-note="handleUpdateNote"
      @update-image="handleUpdateImage"
      @edit="editingItem = $event"
    />

    <Pagination
      :page="page"
      :total-pages="totalPages"
      :page-size="pageSize"
      :total="totalItems"
      @update:page="goTo"
      @update:page-size="setPageSize"
    />

    <EditFridgeItemModal
      :item="editingItem"
      :submitting="submitting"
      @save="handleSave"
      @close="editingItem = null"
    />
  </div>
</template>

<style scoped>
.fridge-view h1 {
  margin: 0;
  font-size: 1.5rem;
}

.page-head {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1rem;
}

.sub {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
  line-height: 1.5;
}
</style>