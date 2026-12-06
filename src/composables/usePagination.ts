import {computed, type ComputedRef, type Ref, ref, watch} from 'vue'

export interface PaginationOptions {
  initialPageSize?: number
  /** Gdy się zmieni (np. filtr, wyszukiwarka), strona wraca do 1. */
  resetKey?: Ref<unknown> | ComputedRef<unknown>
}

export function usePagination<T>(source: Ref<T[]>, opts: PaginationOptions = {}) {
  const page = ref(1)
  const pageSize = ref(opts.initialPageSize ?? 20)

  const total = computed(() => source.value.length)
  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))

  const paginated = computed(() => {
    const start = (page.value - 1) * pageSize.value
    return source.value.slice(start, start + pageSize.value)
  })

  // Clamp: gdy lista się skróci (usunięcie, filtr), nie zostawaj na pustej stronie
  watch(totalPages, tp => {
    if (page.value > tp) page.value = tp
  })

  // Reset na zmianę filtra / sklepu / trybu grupowania
  if (opts.resetKey) {
    watch(opts.resetKey, () => {
      page.value = 1
    })
  }

  function next() {
    if (page.value < totalPages.value) page.value++
  }

  function prev() {
    if (page.value > 1) page.value--
  }

  function goTo(p: number) {
    if (p >= 1 && p <= totalPages.value) page.value = p
  }

  function setPageSize(size: number) {
    if (size < 1) return
    pageSize.value = size
    page.value = 1
  }

  function reset() {
    page.value = 1
  }

  return {page, pageSize, total, totalPages, paginated, next, prev, goTo, setPageSize, reset}
}