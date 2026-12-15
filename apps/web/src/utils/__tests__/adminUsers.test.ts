import { describe, expect, it } from 'vitest'
import { providerLabelKey, shortUserId } from '../adminUsers'

describe('adminUsers', () => {
  it('shortUserId keeps the first 8 characters', () => {
    expect(shortUserId('00000004-0000-4000-8000-000000000000')).toBe('00000004')
    expect(shortUserId('abc')).toBe('abc')
    expect(shortUserId('')).toBe('')
  })

  it('providerLabelKey maps the known providers', () => {
    expect(providerLabelKey('email')).toBe('admin.provider.email')
    expect(providerLabelKey('google')).toBe('admin.provider.google')
    expect(providerLabelKey('apple')).toBe('admin.provider.apple')
  })

  it('providerLabelKey is null for anything else', () => {
    expect(providerLabelKey('facebook')).toBeNull()
    expect(providerLabelKey('constructor')).toBeNull()
  })
})
