import { describe, expect, it } from 'vitest'
import {
  NICKNAME_PROMPT_KEY_PREFIX,
  markNicknamePromptShown,
  nicknameErrorKey,
  shouldPromptNickname,
} from '../nickname'

function memoryStorage() {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value)
    },
    items,
  }
}

describe('nickname prompt flag', () => {
  it('prompts once per user id', () => {
    const storage = memoryStorage()
    const user = { id: 'u1', needsNickname: true }
    expect(shouldPromptNickname(user, storage)).toBe(true)
    markNicknamePromptShown('u1', storage)
    expect(storage.items.get(NICKNAME_PROMPT_KEY_PREFIX + 'u1')).toBe('1')
    expect(shouldPromptNickname(user, storage)).toBe(false)
    expect(shouldPromptNickname({ id: 'u2', needsNickname: true }, storage)).toBe(true)
  })

  it('does not prompt a user who has a name, or nobody', () => {
    const storage = memoryStorage()
    expect(shouldPromptNickname({ id: 'u1', needsNickname: false }, storage)).toBe(false)
    expect(shouldPromptNickname({ id: 'u1' }, storage)).toBe(false)
    expect(shouldPromptNickname(null, storage)).toBe(false)
  })

  it('prompts without storage and swallows storage errors', () => {
    const user = { id: 'u1', needsNickname: true }
    expect(shouldPromptNickname(user, null)).toBe(true)
    const broken = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('full')
      },
    }
    expect(shouldPromptNickname(user, broken)).toBe(false)
    expect(() => markNicknamePromptShown('u1', broken)).not.toThrow()
    expect(() => markNicknamePromptShown('u1', null)).not.toThrow()
  })
})

describe('nicknameErrorKey', () => {
  it('maps each server code to its message', () => {
    expect(nicknameErrorKey('NICKNAME_LENGTH')).toBe('nickname.errLength')
    expect(nicknameErrorKey('NICKNAME_CHARS')).toBe('nickname.errChars')
    expect(nicknameErrorKey('NICKNAME_NOT_ALLOWED')).toBe('nickname.errNotAllowed')
    expect(nicknameErrorKey('NICKNAME_TAKEN')).toBe('nickname.errTaken')
  })

  it('uses the generic message for anything else', () => {
    expect(nicknameErrorKey('INTERNAL_ERROR')).toBe('nickname.errGeneric')
    expect(nicknameErrorKey(null)).toBe('nickname.errGeneric')
    expect(nicknameErrorKey(undefined)).toBe('nickname.errGeneric')
    expect(nicknameErrorKey('toString')).toBe('nickname.errGeneric')
  })
})
