/** The first 8 characters of a user id (Cognito sub), so rows with the same name can be told apart. */
export function shortUserId(id: string): string {
  return id.slice(0, 8)
}

const PROVIDER_KEYS: ReadonlyMap<string, string> = new Map([
  ['email', 'admin.provider.email'],
  ['google', 'admin.provider.google'],
  ['apple', 'admin.provider.apple'],
])

/** The i18n key for a sign-in provider id, or null (show the raw id). */
export function providerLabelKey(provider: string): string | null {
  return PROVIDER_KEYS.get(provider) ?? null
}
