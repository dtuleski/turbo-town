import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import NicknameDialog from './NicknameDialog'
import { markNicknamePromptShown, shouldPromptNickname } from '@/utils/nickname'

function browserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

/**
 * Asks a signed-in player without a name of their own to choose a nickname, once per user in this
 * browser, pre-filled with their suggestion. Until they choose, the suggestion is their public name.
 * Mounted once, in the signed-in layout.
 */
const NicknamePrompt = () => {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [initial, setInitial] = useState('')

  useEffect(() => {
    if (!user) return
    const storage = browserStorage()
    if (!shouldPromptNickname(user, storage)) return
    markNicknamePromptShown(user.id, storage)
    setInitial(user.username)
    setOpen(true)
  }, [user])

  return <NicknameDialog isOpen={open} initialValue={initial} allowSkip onClose={() => setOpen(false)} />
}

export default NicknamePrompt
