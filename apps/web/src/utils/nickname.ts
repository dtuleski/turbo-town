import type { User } from '@/types/auth'

/** localStorage key prefix: one flag per user id, set when the nickname prompt was shown. */
export const NICKNAME_PROMPT_KEY_PREFIX = 'dashden.nicknamePromptShown.'

type FlagStorage = Pick<Storage, 'getItem'>

/** Show the one-time nickname prompt: the user has no name of their own and was not asked here yet. */
export function shouldPromptNickname(
  user: Pick<User, 'id' | 'needsNickname'> | null,
  storage: FlagStorage | null
): boolean {
  if (!user?.id || !user.needsNickname) return false
  try {
    return !storage?.getItem(NICKNAME_PROMPT_KEY_PREFIX + user.id)
  } catch {
    return false
  }
}

/** Remembers that the prompt was shown to this user in this browser. Never throws. */
export function markNicknamePromptShown(userId: string, storage: Pick<Storage, 'setItem'> | null): void {
  try {
    storage?.setItem(NICKNAME_PROMPT_KEY_PREFIX + userId, '1')
  } catch {
    /* storage full or blocked: the prompt may show again on the next load */
  }
}

const ERROR_KEYS: ReadonlyMap<string, string> = new Map([
  ['NICKNAME_LENGTH', 'nickname.errLength'],
  ['NICKNAME_CHARS', 'nickname.errChars'],
  ['NICKNAME_NOT_ALLOWED', 'nickname.errNotAllowed'],
  ['NICKNAME_TAKEN', 'nickname.errTaken'],
])

/** The i18n key for a nickname error code; the generic message for anything else. */
export function nicknameErrorKey(code: string | null | undefined): string {
  return (code && ERROR_KEYS.get(code)) || 'nickname.errGeneric'
}
