import { gql } from '@apollo/client'
import { gameClient } from './client'

export const SET_NICKNAME = gql`
  mutation SetNickname($nickname: String!) {
    setNickname(nickname: $nickname) {
      nickname
    }
  }
`

/**
 * Saves the caller's public nickname. The server validates it (length, characters, blocklist,
 * uniqueness) and returns the stored value. Errors are rethrown; read the code with
 * nicknameErrorCode.
 */
export const setNickname = async (nickname: string): Promise<string> => {
  const result = await gameClient.mutate({
    mutation: SET_NICKNAME,
    variables: { nickname },
  })
  const saved = (result.data as { setNickname?: { nickname?: unknown } } | null | undefined)?.setNickname?.nickname
  return typeof saved === 'string' ? saved : nickname
}

/** The server error code (NICKNAME_TAKEN, ...) of a failed setNickname, or null. */
export const nicknameErrorCode = (error: unknown): string | null => {
  const e = error as { graphQLErrors?: { extensions?: { code?: unknown } }[] } | null
  const code = e?.graphQLErrors?.[0]?.extensions?.code
  return typeof code === 'string' ? code : null
}
