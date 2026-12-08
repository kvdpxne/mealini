import {computed, onMounted, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {storeToRefs} from 'pinia'
import {useShoppingStore} from '@/stores/shopping.store'
import {useAuthStore} from '@/stores/auth.store'
import {useStoresStore} from '@/stores/stores.store'
import {useStoreZonesStore} from '@/stores/storeZones.store'
import {useProductLocationsStore} from '@/stores/productLocations.store'
import {useConfirmStore} from '@/stores/confirm.store'
import {useAsyncAction} from '@/composables/useAsyncAction'
import {useRealtimeSubscription} from '@/composables/useRealtimeSubscription'
import {useRealtimePartnerToast} from '@/composables/useRealtimePartnerToast'
import {type ShoppingSort, useShoppingItems} from '@/composables/useShoppingItems'
import {useShoppingLocationGroups} from '@/composables/useShoppingLocationGroups'
import {useSelectedStore} from '@/composables/useSelectedStore'
import {useRouteSortPreference} from '@/composables/useRouteSortPreference'
import {useOnlineStatus} from '@/composables/useOnlineStatus'
import {useUserPreferences} from '@/composables/useUserPreferences'
import {useToastStore} from '@/stores/toast.store'
import type {ShoppingListItem} from '@/types/database.types'
import {usePagination} from '@/composables/usePagination'

export function useShoppingView() {
  const {t} = useI18n()
  const shoppingStore = useShoppingStore()
  const storesStore = useStoresStore()
  const zonesStore = useStoreZonesStore()
  const locationsStore = useProductLocationsStore()
  const authStore = useAuthStore()
  const confirm = useConfirmStore()
  const toast = useToastStore()

  const {items, suggestions, error, loading} = storeToRefs(shoppingStore)
  const {stores, currentMapUrl} = storeToRefs(storesStore)
  const {zones} = storeToRefs(zonesStore)
  const {locations} = storeToRefs(locationsStore)
  const {isOnline} = useOnlineStatus()
  const {preferences} = useUserPreferences()
  const {run} = useAsyncAction()
  const {run: runMoveAll, pending: movingAll} = useAsyncAction()

  const {selectedStoreId, set: setSelectedStore} = useSelectedStore()
  const {isEnabled, setEnabled} = useRouteSortPreference()

  const search = ref('')
  const sort = ref<ShoppingSort>('name-asc')
  const newItem = ref('')
  const newQuantity = ref(1)
  const newUnit = ref('szt')
  const newNote = ref('')

  const {toBuy, bought, isSearchActive} = useShoppingItems(items, search)

  const activeStoreId = computed(() => {
    if (!selectedStoreId.value) return null
    return stores.value.some(s => s.id === selectedStoreId.value) ? selectedStoreId.value : null
  })
  const activeStore = computed(() =>
    activeStoreId.value ? stores.value.find(s => s.id === activeStoreId.value) ?? null : null,
  )

  const routeSortEnabled = computed(() =>
    activeStoreId.value ? isEnabled(activeStoreId.value) : false,
  )
  const useGroupedView = computed(
    () => activeStoreId.value !== null && zones.value.length > 0 && routeSortEnabled.value,
  )
  const showBoughtSection = computed(() => bought.value.length > 0 || loading.value)

  const toBuyPagination = usePagination(toBuy, {
    initialPageSize: 20,
    resetKey: computed(
      () => `${search.value}|${sort.value}|${activeStoreId.value}|${useGroupedView.value}`,
    ),
  })

  const {groups, zoneIdFor} = useShoppingLocationGroups(toBuyPagination.paginated, zones, locations)

  function handleToggleRouteSort(enabled: boolean) {
    if (!activeStoreId.value) return
    setEnabled(activeStoreId.value, enabled)
  }

  async function initialFetch() {
    if (!authStore.householdId) return
    await Promise.all([
      shoppingStore.fetchItems(authStore.householdId),
      shoppingStore.fetchSuggestions(authStore.householdId),
      storesStore.fetchStores(authStore.householdId),
    ])
  }

  async function realtimeRefresh() {
    if (!authStore.householdId) return
    await Promise.all([
      shoppingStore.fetchItems(authStore.householdId, {silent: true}),
      shoppingStore.fetchSuggestions(authStore.householdId),
    ])
  }

  async function loadStoreContext(storeId: string | null) {
    if (!storeId) return
    // Ładujemy strefy i przypisania równolegle; currentStore nie jest tu potrzebny
    // (dropdown sklepu korzysta z listy `stores`), ale `currentMapUrl` tak.
    await Promise.all([
      storesStore.fetchStore(storeId),
      zonesStore.fetchZones(storeId),
      locationsStore.fetchLocations(storeId),
    ])
  }

  async function handleAdd() {
    if (!authStore.householdId || !newItem.value.trim()) return
    const result = await run(async () => {
      await shoppingStore.addItem(
        authStore.householdId!,
        newItem.value,
        newQuantity.value,
        newUnit.value,
        newNote.value.trim() || null,
      )
      return true as const
    }, {success: t('shopping.toasts.added')})
    if (result && preferences.value.clearInputAfterAdd) {
      newItem.value = ''
      newQuantity.value = 1
      newUnit.value = 'szt'
      newNote.value = ''
    }
  }

  async function handleQuickAdd(name: string) {
    if (!authStore.householdId || !isOnline.value) return
    await run(async () => {
      await shoppingStore.addItem(authStore.householdId!, name)
      return true as const
    }, {success: t('shopping.toasts.addedQuick', {name})})
    toBuyPagination.reset()
  }

  async function handleToggle(id: string) {
    await run(async () => {
      await shoppingStore.toggleBought(id)
      return true as const
    })
  }

  async function handleUpdateName(id: string, name: string) {
    await run(async () => {
      await shoppingStore.updateName(id, name)
      return true as const
    })
  }

  async function handleUpdateQuantity(id: string, quantity: number, unit: string) {
    await run(async () => {
      await shoppingStore.updateQuantity(id, quantity, unit)
      return true as const
    })
  }

  async function handleUpdateNote(id: string, note: string | null) {
    await run(async () => {
      await shoppingStore.updateNote(id, note)
      return true as const
    })
  }

  async function handleUpdateImage(id: string, path: string | null) {
    await run(async () => {
      await shoppingStore.updateImagePath(id, path)
      return true as const
    })
  }

  async function handleDelete(id: string) {
    const ok = await confirm.ask(t('confirm.deleteShoppingItem.message'), t('confirm.deleteShoppingItem.title'))
    if (!ok) return

    const deleted = await run(async () => {
      return await shoppingStore.deleteItem(id)
    })
    if (!deleted) return

    toast.showWithAction(
      `${t('shopping.item.delete')}: ${deleted.name}`,
      'info',
      {
        label: t('common.undo'),
        handler: () => handleUndoDelete(deleted)
      },
      5000,
    )
  }

  async function handleUndoDelete(item: ShoppingListItem) {
    await run(async () => {
      await shoppingStore.restoreItem(item);
      return true as const
    }, {success: t('shopping.toasts.restored')})
  }

  async function handleClear() {
    if (!authStore.householdId) {
      return
    }
    const ok = await confirm.ask(
      t('confirm.clearBought.message'),
      t('confirm.clearBought.title')
    )
    if (!ok) {
      return
    }
    await run(async () => {
      await shoppingStore.clearBought(authStore.householdId!);
      return true as const
    }, {success: t('shopping.toasts.clearedBought')})
  }

  async function handleMoveToFridge(id: string) {
    await run(async () => {
      await shoppingStore.moveToFridge(id);
      return true as const
    }, {success: t('shopping.toasts.movedToFridge')})
  }

  async function handleMoveAllBought() {
    if (!authStore.householdId) return
    await runMoveAll(async () => {
      return await shoppingStore.moveAllBoughtToFridge(authStore.householdId!)
    }, {
      success: n => t('shopping.toasts.movedBulk', {n}),
    })
  }

  async function handleSetZone(itemName: string, zoneId: string | null) {
    if (!authStore.householdId || !activeStoreId.value) return
    await run(async () => {
      await locationsStore.setLocation(
        authStore.householdId!,
        activeStoreId.value!,
        itemName,
        zoneId,
      )
      return true as const
    })
  }

  function selectStore(id: string | null) {
    setSelectedStore(id)
  }

  watch(
    activeStoreId,
    async (id) => {
      if (id) await loadStoreContext(id)
    },
    {immediate: true},
  )

  onMounted(async () => {
    if (isOnline.value) await initialFetch()
  })

  useRealtimePartnerToast<ShoppingListItem>(
    'shopping_list_items',
    (actor, name) => t('shopping.toasts.partnerAdded', {actor, name}),
    {onChange: realtimeRefresh},
  )

  useRealtimeSubscription('product_locations', () => {
    if (activeStoreId.value) locationsStore.fetchLocations(activeStoreId.value)
  })

  return {
    items, suggestions, error, loading,
    stores, zones, currentMapUrl,
    isOnline, preferences, movingAll,
    search, sort, newItem, newQuantity, newUnit, newNote,
    toBuy, toBuyPagination, bought, isSearchActive,
    activeStoreId, activeStore, routeSortEnabled, useGroupedView, showBoughtSection,
    groups, zoneIdFor, realtimeRefresh,
    selectStore, handleToggleRouteSort,
    handleAdd, handleQuickAdd, handleToggle,
    handleUpdateName, handleUpdateQuantity, handleUpdateNote, handleUpdateImage,
    handleDelete, handleClear,
    handleMoveToFridge, handleMoveAllBought, handleSetZone,
    clearError: shoppingStore.clearError,
  }
}