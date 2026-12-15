import { describe, expect, it } from 'vitest'
import { userFromClaims } from '../authUser'
import { suggestNickname } from '../nicknameShared'

const SUB = '00000003-0000-4000-8000-000000000000'

describe('userFromClaims', () => {
  it('native user: the username (preferred_username) even when name differs', () => {
    const user = userFromClaims({
      userId: SUB,
      attributes: { sub: SUB, email: 'kid@example.com', preferred_username: 'ana_s', name: 'Ana_S' },
    })
    expect(user.username).toBe('ana_s')
    expect(user.needsNickname).toBe(false)
    expect(user.email).toBe('kid@example.com')
    expect(user.tier).toBe('FREE')
  })

  it('Google user: the provider name', () => {
    const user = userFromClaims({ userId: SUB, attributes: { name: 'Ana Silva', given_name: 'Ana' } })
    expect(user.username).toBe('Ana Silva')
  })

  it('Apple user with only a first name: the first name, no prompt', () => {
    const user = userFromClaims({
      userId: SUB,
      attributes: {},
      payload: { sub: SUB, given_name: 'Ana', 'cognito:username': 'SignInWithApple_1', email: 'x@privaterelay.appleid.com' },
    })
    expect(user.username).toBe('Ana')
    expect(user.needsNickname).toBe(false)
    expect(user.email).toBe('x@privaterelay.appleid.com')
  })

  it('no name at all: the suggestion and a prompt, nothing from the email', () => {
    const user = userFromClaims({
      userId: SUB,
      attributes: { email: 'secret.kid@example.com' },
    })
    expect(user.username).toBe(suggestNickname(SUB))
    expect(user.needsNickname).toBe(true)
    expect(user.username.toLowerCase()).not.toContain('secret')
    expect(user.username).not.toContain('@')
  })

  it('ignores a federated Cognito id in preferred_username', () => {
    const user = userFromClaims({ userId: SUB, attributes: { preferred_username: 'Google_1', given_name: 'Ana' } })
    expect(user.username).toBe('Ana')
  })

  it('fresh attributes win over the token payload (a new nickname before the token refresh)', () => {
    const user = userFromClaims({
      userId: SUB,
      attributes: { preferred_username: 'BlueRocket42' },
      payload: { sub: SUB, given_name: 'Ana' },
      tier: 'PREMIUM',
    })
    expect(user.username).toBe('BlueRocket42')
    expect(user.tier).toBe('PREMIUM')
  })

  it('uses the fallback email only when no other email is known', () => {
    expect(userFromClaims({ userId: SUB, attributes: {}, fallbackEmail: 'a@example.com' }).email).toBe('a@example.com')
    expect(userFromClaims({ userId: SUB, attributes: {}, payload: { email: 'b@example.com' }, fallbackEmail: 'a@example.com' }).email).toBe('b@example.com')
  })
})
