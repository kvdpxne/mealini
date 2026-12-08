import { createI18n, type LocaleMessages } from 'vue-i18n'

const modules = import.meta.glob<Record<string, unknown>>('./locales/*.json', {
  eager: true,
  import: 'default',
})

export const loadedMessages = Object.fromEntries(
  Object.entries(modules).map(([path, msgs]) => {
    const code = path.replace('./locales/', '').replace('.json', '')
    return [code, msgs]
  }),
) as LocaleMessages<string, Record<string, unknown>>

export const SUPPORTED_LOCALES = Object.keys(loadedMessages)

const STORAGE_KEY = 'mealini:locale'
export const DEFAULT_LOCALE = 'pl'

function detectInitialLocale(): string {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
  if (saved && SUPPORTED_LOCALES.includes(saved)) return saved
  return DEFAULT_LOCALE
}

export const i18n = createI18n({
  legacy: false,
  locale: detectInitialLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages: loadedMessages,
  missingWarn: import.meta.env.DEV,
  fallbackWarn: import.meta.env.DEV,
})

if (typeof document !== 'undefined') {
  document.documentElement.setAttribute('lang', i18n.global.locale.value)
}