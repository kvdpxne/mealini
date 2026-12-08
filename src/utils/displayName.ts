export interface NameableUser {
  email?: string | null
  nickname?: string | null
  first_name?: string | null
  last_name?: string | null
}

type TFunc = (key: string) => string

const defaultT: TFunc = (key) => (key === 'common.user' ? 'Użytkownik' : key)

export function displayName(user: NameableUser | null | undefined, t: TFunc = defaultT): string {
  if (!user) return t('common.user')
  const nick = user.nickname?.trim()
  if (nick) return nick
  const email = user.email?.trim()
  if (email) return email
  return t('common.user');
}

/**
 * Nazwa do korespondencji e-mail ("Szanowna Pani Anno", "Cześć Anna").
 * Priorytet: "First Last" → displayName (nickname → email).
 */
export function correspondenceName(user: NameableUser | null | undefined): string {
  if (!user) return 'Użytkowniku'
  const first = user.first_name?.trim()
  const last = user.last_name?.trim()
  const full = [first, last].filter(Boolean).join(' ').trim()
  if (full) return full
  return displayName(user)
}