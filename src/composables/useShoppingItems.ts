import {computed, type Ref} from 'vue'
import type {ShoppingListItem} from '@/types/database.types'

export type ShoppingSort = 'name-asc' | 'name-desc' | 'created-desc' | 'created-asc'

export function useShoppingItems(
  source: Ref<ShoppingListItem[]>,
  search: Ref<string>,
  sort?: Ref<ShoppingSort>,
) {
  const filtered = computed(() => {
    const q = search.value.trim().toLowerCase()
    const list = q
      ? source.value.filter(i => i.name.toLowerCase().includes(q))
      : [...source.value]

    const sortBy = sort?.value ?? 'name-asc'
    list.sort((a, b) => {
      switch (sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name, 'pl')
        case 'created-desc':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        case 'created-asc':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name, 'pl')
      }
    })
    return list
  })

  const toBuy = computed(() => filtered.value.filter(i => !i.is_bought))
  const bought = computed(() => filtered.value.filter(i => i.is_bought))
  const isSearchActive = computed(() => search.value.trim().length > 0)

  return {filtered, toBuy, bought, isSearchActive}
}