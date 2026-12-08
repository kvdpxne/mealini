import type {ShoppingListItem, StoreZone} from '@/types/database.types'

export interface FormatterDeps {
  t: (key: string, named?: Record<string, unknown>) => string
  formatQuantity: (qty: number, unit: string) => string
  formatDate?: (date: Date) => string
}

export interface FormatOptions {
  /** Nazwa sklepu, jeśli wybrany (dla nagłówka). */
  storeName?: string | null
  /** Strefy w kolejności trasy – jeśli podane, grupujemy po strefach. */
  zones?: StoreZone[]
  /** Funkcja przypisania pozycji do strefy (dla grupowania). */
  zoneIdFor?: (item: ShoppingListItem) => string | null
  /** Czy dołączyć sekcję „Kupione”. */
  includeBought?: boolean
}

export function formatShoppingList(
  toBuy: ShoppingListItem[],
  bought: ShoppingListItem[],
  deps: FormatterDeps,
  opts: FormatOptions = {},
): string {
  const {t, formatQuantity} = deps
  const lines: string[] = []
  const date = deps.formatDate
    ? deps.formatDate(new Date())
    : new Date().toLocaleDateString()

  lines.push(t('listFormatter.header'))
  if (opts.storeName) lines.push(t('listFormatter.store', {name: opts.storeName}))
  lines.push(t('listFormatter.date', {date}))
  lines.push('')

  if (toBuy.length === 0 && (!opts.includeBought || bought.length === 0)) {
    lines.push(t('listFormatter.empty'))
    return lines.join('\n')
  }

  // Grupowanie po strefach (jeśli podane), inaczej płaska lista
  const useZones = opts.zones && opts.zones.length > 0 && opts.zoneIdFor

  if (useZones) {
    const byZone = new Map<string, ShoppingListItem[]>()
    const unassigned: ShoppingListItem[] = []

    for (const item of toBuy) {
      const zoneId = opts.zoneIdFor!(item)
      if (zoneId) {
        const arr = byZone.get(zoneId) ?? []
        arr.push(item)
        byZone.set(zoneId, arr)
      } else {
        unassigned.push(item)
      }
    }

    for (const zone of opts.zones!) {
      const items = byZone.get(zone.id)
      if (!items || items.length === 0) continue
      lines.push(`📍 ${zone.name}`)
      for (const item of items) lines.push(formatItemLine(item, formatQuantity))
      lines.push('')
    }

    if (unassigned.length > 0) {
      lines.push(`📍 ${t('listFormatter.unassigned')}`)
      for (const item of unassigned) lines.push(formatItemLine(item, formatQuantity))
      lines.push('')
    }
  } else {
    lines.push(t('listFormatter.toBuy', {n: toBuy.length}))
    for (const item of toBuy) lines.push(formatItemLine(item, formatQuantity))
    lines.push('')
  }

  if (opts.includeBought && bought.length > 0) {
    lines.push(t('listFormatter.bought', {n: bought.length}))
    for (const item of bought) lines.push(`✓ ${formatItemLine(item, formatQuantity, false)}`)
    lines.push('')
  }

  lines.push('—')
  lines.push(t('listFormatter.footer'))
  return lines.join('\n').trim()
}

function formatItemLine(
  item: ShoppingListItem,
  formatQuantity: (qty: number, unit: string) => string,
  withBox = true,
): string {
  const prefix = withBox ? '☐ ' : ''
  const qty = formatQuantity(item.quantity, item.unit)
  const note = item.note ? `  (${item.note})` : ''
  return `${prefix}${item.name} — ${qty}${note}`
}