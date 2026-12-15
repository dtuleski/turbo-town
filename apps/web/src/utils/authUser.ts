import type { User } from '@/types/auth'
import { needsNickname, publicDisplayName } from '@/utils/nicknameShared'

export interface UserFromClaimsInput {
  userId: string
  /** Fresh Cognito attributes (fetchUserAttributes). They win over the token payload. */
  attributes: Record<string, string | undefined>
  /** ID token payload. */
  payload?: Record<string, unknown>
  fallbackEmail?: string
  tier?: User['tier']
}

/**
 * The signed-in user as the web shows it. The name follows the same public display name rule as
 * the server and the app: never the email or the Cognito username; the suggested nickname when
 * the account has no name of its own (then `needsNickname` is true).
 */
export function userFromClaims(input: UserFromClaimsInput): User {
  const attrs: Record<string, unknown> = { ...(input.payload ?? {}) }
  for (const [key, value] of Object.entries(input.attributes)) {
    if (value !== undefined) attrs[key] = value
  }
  if (typeof attrs.sub !== 'string' || !attrs.sub) attrs.sub = input.userId

  const payloadEmail = typeof input.payload?.email === 'string' ? input.payload.email : ''
  const now = new Date().toISOString()
  return {
    id: input.userId,
    email: input.attributes.email || payloadEmail || input.fallbackEmail || '',
    username: publicDisplayName(attrs),
    needsNickname: needsNickname(attrs),
    tier: input.tier ?? 'FREE',
    createdAt: now,
    updatedAt: now,
  }
}
