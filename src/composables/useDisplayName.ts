import {useI18n} from 'vue-i18n'
import {displayName, type NameableUser} from '@/utils/displayName'

export function useDisplayName() {
  const {t} = useI18n()
  return (user: NameableUser | null | undefined) => displayName(user, t)
}