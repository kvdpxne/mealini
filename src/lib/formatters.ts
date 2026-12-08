import { useI18n } from 'vue-i18n'
import { parseLocalDate, todayLocalMidnight, daysBetween } from '@/utils/date'
import { isKnownUnit, UNIT_DEFS } from '@/lib/units'

export interface QuantityParts {
  value: number
  unit: string
}

export function useFormatters() {
  const { n, d, t, locale } = useI18n()

  function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return options ? n(value, options) : n(value)
  }

  function formatQuantity(qty: number, unit: string): string {
    return `${n(qty)} ${unit}`
  }

  function formatQuantityParts(qty: number, unit: string): QuantityParts {
    if (!Number.isFinite(qty)) return { value: qty, unit }
    if (!isKnownUnit(unit)) return { value: qty, unit }
    const def = UNIT_DEFS[unit]
    if (def.dimension === 'count') return { value: qty, unit }
    const base = qty * def.toBaseFactor
    const round = (v: number) => Math.round(v * 100) / 100
    if (def.dimension === 'mass') {
      return base >= 1000
        ? { value: round(base / 1000), unit: 'kg' }
        : { value: round(base), unit: 'g' }
    }
    return base >= 1000
      ? { value: round(base / 1000), unit: 'l' }
      : { value: round(base), unit: 'ml' }
  }

  function formatDate(iso: string | null): string {
    if (!iso) return '—'
    try { return d(new Date(iso), 'short') } catch { return '—' }
  }

  function formatDateTime(iso: string | null): string {
    if (!iso) return '—'
    try { return d(new Date(iso), 'long') } catch { return '—' }
  }

  function formatRelativeExpiry(dateStr: string | null): string {
    if (!dateStr) return t('relativeExpiry.noExpiry')
    let target: Date
    try { target = parseLocalDate(dateStr) } catch { return t('relativeExpiry.invalidDate') }
    const diff = daysBetween(todayLocalMidnight(), target)
    if (diff < 0) return t('relativeExpiry.overdueDays', { n: Math.abs(diff) })
    if (diff === 0) return t('relativeExpiry.today')
    if (diff === 1) return t('relativeExpiry.tomorrow')
    if (diff <= 7) return t('relativeExpiry.inDays', { n: diff })
    return t('relativeExpiry.untilDate', { date: formatDate(dateStr) })
  }

  return {
    locale,
    t,
    formatNumber,
    formatQuantity,
    formatQuantityParts,
    formatDate,
    formatDateTime,
    formatRelativeExpiry,
  }
}