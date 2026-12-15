import { beforeEach, describe, expect, it, vi } from 'vitest'

const mutate = vi.fn()
vi.mock('../client', () => ({ gameClient: { mutate: (...a: unknown[]) => mutate(...a), query: vi.fn() } }))

import { nicknameErrorCode, setNickname } from '../nickname'

beforeEach(() => {
  mutate.mockReset()
})

describe('setNickname', () => {
  it('sends the setNickname mutation and returns the stored nickname', async () => {
    mutate.mockResolvedValue({ data: { setNickname: { nickname: 'BlueRocket42' } } })
    expect(await setNickname('BlueRocket42')).toBe('BlueRocket42')
    const call = mutate.mock.calls[0][0]
    expect(call.mutation.loc.source.body).toContain('setNickname(nickname: $nickname)')
    expect(call.variables).toEqual({ nickname: 'BlueRocket42' })
  })

  it('rethrows a failure', async () => {
    mutate.mockRejectedValue(new Error('That nickname is already taken'))
    await expect(setNickname('Taken_1')).rejects.toThrow('That nickname is already taken')
  })
})

describe('nicknameErrorCode', () => {
  it('reads the server code of a GraphQL error', () => {
    expect(nicknameErrorCode({ graphQLErrors: [{ extensions: { code: 'NICKNAME_TAKEN' } }] })).toBe('NICKNAME_TAKEN')
  })

  it('is null for other errors', () => {
    expect(nicknameErrorCode(new Error('network'))).toBeNull()
    expect(nicknameErrorCode(null)).toBeNull()
    expect(nicknameErrorCode({ graphQLErrors: [{ extensions: { code: 42 } }] })).toBeNull()
  })
})
