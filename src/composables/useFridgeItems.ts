import {computed, type Ref} from 'vue'
import type {FridgeItem} from '@/types/database.types'
import type {ProductCategory} from '@/lib/productCategories'
import {daysBetween, parseLocalDate, todayLocalMidnight} from '@/utils/date'

export type ExpiryStatus = 'expired' | 'expiring' | 'fresh' | 'no-date'
export type ExpiryFilter = 'all' | ExpiryStatus
export type ProductCategoryFilter = 'all' | 'uncategorized' | ProductCategory
export type FridgeSort = 'name-asc' | 'name-desc' | 'created-desc' | 'created-asc'

function categorizeExpiry(expiry: string | null): ExpiryStatus {
  if (!expiry) return 'no-date'
  let diffDays: number
  try {
    diffDays = daysBetween(todayLocalMidnight(), parseLocalDate(expiry))
  } catch {
    return 'no-date'
  }
  if (diffDays < 0) return 'expired'
  if (diffDays <= 3) return 'expiring'
  return 'fresh'
}

export function useFridgeItems(
  source: Ref<FridgeItem[]>,
  searchQuery?: Ref<string>,
  expiryFilter?: Ref<ExpiryFilter>,
  productCategory?: Ref<ProductCategoryFilter>,
  sort?: Ref<FridgeSort>,
) {
  const filteredSorted = computed(() => {
    let list = [...source.value]

    if (searchQuery?.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase()
      list = list.filter(i => i.name.toLowerCase().includes(q))
    }

    const cat = productCategory?.value ?? 'all'
    if (cat === 'uncategorized') {
      list = list.filter(i => i.category === null)
    } else if (cat !== 'all') {
      list = list.filter(i => i.category === cat)
    }

    const exp = expiryFilter?.value ?? 'all'
    if (exp !== 'all') {
      list = list.filter(i => categorizeExpiry(i.expiry_date) === exp)
    }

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

  const expiringSoon = computed(() =>
    filteredSorted.value.filter(i => categorizeExpiry(i.expiry_date) === 'expiring'),
  )
  const expired = computed(() =>
    filteredSorted.value.filter(i => categorizeExpiry(i.expiry_date) === 'expired'),
  )

  return {filteredSorted, expiringSoon, expired, categorize: categorizeExpiry}
}