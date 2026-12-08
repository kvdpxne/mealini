import {useI18n} from 'vue-i18n'
import {SUPPORTED_LOCALES} from '@/i18n'

const STORAGE_KEY = 'mealini:locale'

export const LOCALE_LABELS: Record<string, string> = {
  pl: 'Polski',
  en: 'English',
}

export function useLocale() {
  const {locale, t} = useI18n()

  function setLocale(code: string) {
    if (!SUPPORTED_LOCALES.includes(code)) return
    locale.value = code
    localStorage.setItem(STORAGE_KEY, code)
    document.documentElement.setAttribute('lang', code)
  }

  return {
    locale,
    setLocale,
    supported: SUPPORTED_LOCALES,
    label: (code: string) => LOCALE_LABELS[code] ?? code.toUpperCase(),
    t,
  }
}