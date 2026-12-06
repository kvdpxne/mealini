<script setup lang="ts">
import {computed, ref} from 'vue'
import {storeToRefs} from 'pinia'
import {Link2, ListChecks, Package, Plus, Share2} from 'lucide-vue-next'
import {useShoppingStore} from '@/stores/shopping.store'
import {useShoppingView} from '@/composables/useShoppingView'
import ShoppingStoreBar from '@/components/shopping/ShoppingStoreBar.vue'
import ShoppingRouteToggleBar from '@/components/shopping/ShoppingRouteToggleBar.vue'
import ShoppingMapPanel from '@/components/shopping/ShoppingMapPanel.vue'
import ShoppingAddForm from '@/components/shopping/ShoppingAddForm.vue'
import QuickAddChips from '@/components/shopping/QuickAddChips.vue'
import ShoppingFilters from '@/components/shopping/ShoppingFilters.vue'
import ShoppingItemList from '@/components/shopping/ShoppingItemList.vue'
import ShoppingGroupedList from '@/components/shopping/ShoppingGroupedList.vue'
import ShoppingBoughtSection from '@/components/shopping/ShoppingBoughtSection.vue'
import ErrorBanner from '@/components/shared/ErrorBanner.vue'
import {useShoppingSetsStore} from '@/stores/shoppingSets.store'
import SaveCurrentListModal from '@/components/shopping/SaveCurrentListModal.vue'
import AddFromSetModal from '@/components/shopping/AddFromSetModal.vue'
import ShareShoppingListModal from '@/components/shopping/ShareShoppingListModal.vue'
import DropdownMenu from '@/components/shared/DropdownMenu.vue'
import DropdownMenuItem from '@/components/shared/DropdownMenuItem.vue'
import Pagination from '@/components/shared/Pagination.vue'
import CollapsibleAdd from '@/components/shared/CollapsibleAdd.vue'

const shoppingStore = useShoppingStore()
const {error} = storeToRefs(shoppingStore)

const shoppingSetsStore = useShoppingSetsStore()
const showAddForm = ref(false)
const showSaveSet = ref(false)
const showAddFromSet = ref(false)
const showShareLink = ref(false)
const showShareText = ref(false)

const hasSetToOffer = computed(() => shoppingSetsStore.sets.length > 0)
const hasItemsToSave = computed(() => toBuy.value.length > 0)

const {
  suggestions, loading,
  stores, zones, currentMapUrl,
  isOnline,
  movingAll,
  search, sort, newItem, newQuantity, newUnit, newNote,
  toBuy, toBuyPagination, isSearchActive,
  activeStore, routeSortEnabled, useGroupedView, showBoughtSection,
  groups, zoneIdFor,
  selectStore,
  handleToggleRouteSort,
  handleAdd, handleQuickAdd, handleToggle,
  handleUpdateName, handleUpdateQuantity, handleUpdateNote, handleUpdateImage,
  handleDelete, handleClear,
  handleMoveToFridge, handleMoveAllBought, handleSetZone,
  bought,
  clearError,
} = useShoppingView()

const showQuickAdd = ref(false)

const {
  paginated: paginatedToBuy,
  page: toBuyPage,
  pageSize: toBuyPageSize,
  total: toBuyTotal,
  totalPages: toBuyTotalPages,
  goTo: toBuyGoTo,
  setPageSize: toBuySetPageSize,
} = toBuyPagination
</script>

<template>
  <div class="shopping-view">
    <header class="page-head">
      <h1>Lista zakupów</h1>
      <p class="sub">
        Wspólna lista z partnerem. Grupuj produkty po strefach sklepu,
        udostępniaj linkiem lub wysyłaj do Google Keep.
      </p>
    </header>

    <ShoppingStoreBar
      :stores="stores"
      :selected-store-id="activeStore?.id ?? null"
      @select="selectStore"
    />

    <ShoppingRouteToggleBar
      v-if="activeStore"
      :store="activeStore"
      :route-sort-enabled="routeSortEnabled"
      :has-zones="zones.length > 0"
      @update:route-sort-enabled="handleToggleRouteSort"
    />

    <ShoppingMapPanel
      v-if="activeStore && currentMapUrl"
      :store-name="activeStore.name"
      :map-url="currentMapUrl"
    />

    <CollapsibleAdd v-model:open="showAddForm" label="Dodaj pozycję" :disabled="!isOnline">
      <ShoppingAddForm
        v-model:name="newItem"
        v-model:quantity="newQuantity"
        v-model:unit="newUnit"
        v-model:note="newNote"
        :disabled="!isOnline"
        @submit="handleAdd"
      />
    </CollapsibleAdd>

    <CollapsibleAdd
      v-if="suggestions.length > 0"
      v-model:open="showQuickAdd"
      label="Szybkie dodanie"
      :disabled="!isOnline"
    >
      <QuickAddChips
        :show-label="false"
        :suggestions="suggestions"
        :disabled="!isOnline"
        @add="handleQuickAdd"
      />
    </CollapsibleAdd>
    <ShoppingFilters v-model:search="search" v-model:sort="sort" />

    <ErrorBanner v-if="error" :message="error" @dismiss="clearError"/>

    <section>
      <div class="section-head">
        <h2>Do kupienia <span v-if="toBuy.length" class="count">({{ toBuy.length }})</span></h2>

        <div class="section-actions">
          <!-- Menu zestawów -->
          <DropdownMenu label="Zestawy zakupów">
            <DropdownMenuItem
              v-if="hasItemsToSave"
              :icon="Package"
              :disabled="!isOnline"
              @click="showSaveSet = true"
            >
              Zapisz jako zestaw
            </DropdownMenuItem>
            <DropdownMenuItem
              v-if="hasSetToOffer"
              :icon="Plus"
              :disabled="!isOnline"
              @click="showAddFromSet = true"
            >
              Dodaj z zestawu
            </DropdownMenuItem>
            <DropdownMenuItem :icon="ListChecks" to="/sets">
              Zarządzaj zestawami
            </DropdownMenuItem>
          </DropdownMenu>

          <!-- Menu udostępniania -->
          <DropdownMenu label="Udostępnij listę">
            <DropdownMenuItem
              :icon="Link2"
              :disabled="!isOnline"
              @click="showShareLink = true"
            >
              Udostępnij link
            </DropdownMenuItem>
            <DropdownMenuItem
              :icon="Share2"
              :disabled="!isOnline"
              @click="showShareText = true"
            >
              Wyślij do Keep
            </DropdownMenuItem>
          </DropdownMenu>
        </div>
      </div>

      <ShoppingGroupedList
        v-if="useGroupedView"
        :groups="groups"
        :zones="zones"
        :is-online="isOnline"
        :is-search-active="isSearchActive"
        :zone-id-for="zoneIdFor"
        @toggle="handleToggle"
        @delete="handleDelete"
        @set-zone="handleSetZone"
        @update-name="handleUpdateName"
        @update-quantity="handleUpdateQuantity"
        @update-note="handleUpdateNote"
        @update-image="handleUpdateImage"
      />
      <ShoppingItemList
        v-else
        :items="paginatedToBuy"
        :loading="loading"
        :disabled="!isOnline"
        :empty-text="isSearchActive ? 'Brak wyników.' : 'Nic do kupienia.'"
        @toggle="handleToggle"
        @delete="handleDelete"
        @move-to-fridge="handleMoveToFridge"
        @update-name="handleUpdateName"
        @update-quantity="handleUpdateQuantity"
        @update-note="handleUpdateNote"
        @update-image="handleUpdateImage"
      />
      <Pagination
        :page="toBuyPage"
        :total-pages="toBuyTotalPages"
        :page-size="toBuyPageSize"
        :total="toBuyTotal"
        @update:page="toBuyGoTo"
        @update:page-size="toBuySetPageSize"
      />
    </section>

    <ShoppingBoughtSection
      v-if="showBoughtSection"
      :bought="bought"
      :loading="loading"
      :is-online="isOnline"
      :moving-all="movingAll"
      @toggle="handleToggle"
      @delete="handleDelete"
      @move-to-fridge="handleMoveToFridge"
      @move-all-bought="handleMoveAllBought"
      @clear="handleClear"
      @update-name="handleUpdateName"
      @update-quantity="handleUpdateQuantity"
      @update-note="handleUpdateNote"
    />

    <SaveCurrentListModal :visible="showSaveSet" @close="showSaveSet = false"/>
    <AddFromSetModal :visible="showAddFromSet" @close="showAddFromSet = false"/>
  </div>
  <ShareShoppingListModal :visible="showShareLink" @close="showShareLink = false"/>
  <ShareAsTextModal :visible="showShareText" @close="showShareText = false"/>
</template>

<style scoped>
.shopping-view h1 {
  margin: 0 0 1rem;
}

.shopping-view h2 {
  font-size: 1.05rem;
  margin: 0;
  color: #374151;
}

.count {
  color: #6b7280;
  font-weight: 400;
  font-size: 0.85rem;
}

.bulk-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.5rem;
}

/* rozszerz .secondary o linki RouterLink */
.secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: transparent;
  border: 1px solid #d1d5db;
  padding: 0.3rem 0.75rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
  color: inherit;
  text-decoration: none;
  font-family: inherit;
}

.secondary:hover:not(:disabled) {
  background: #f3f4f6;
}

.secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.shopping-view h1 {
  margin: 0 0 1rem;
}

.shopping-view h2 {
  font-size: 1.05rem;
  margin: 0;
  color: #374151;
}

.count {
  color: #6b7280;
  font-weight: 400;
  font-size: 0.85rem;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 1.25rem 0 0.25rem;
}

.section-actions {
  display: flex;
  gap: 0.35rem;
  align-items: center;
}

.shopping-view h1 {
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