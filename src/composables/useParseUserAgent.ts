import {useI18n} from 'vue-i18n'
import {parseUserAgent} from '@/lib/userAgent'

export function useParseUserAgent() {
  const {t} = useI18n()
  return (ua: string | null) => parseUserAgent(ua, t)
}