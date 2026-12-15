import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/components/common/Modal'
import NicknameForm from './NicknameForm'
import { useAuth } from '@/context/AuthContext'
import { nicknameErrorCode, setNickname } from '@/api/nickname'
import { nicknameErrorKey } from '@/utils/nickname'
import { randomNickname, validateNickname } from '@/utils/nicknameShared'

interface NicknameDialogProps {
  isOpen: boolean
  initialValue: string
  allowSkip: boolean
  onClose: () => void
  /** Called with the stored nickname after a successful save (before onClose). */
  onSaved?: (nickname: string) => void
}

/** Choose or change the public nickname. The server has the final say (blocklist, uniqueness). */
const NicknameDialog = ({ isOpen, initialValue, allowSkip, onClose, onSaved }: NicknameDialogProps) => {
  const { t } = useTranslation()
  const { refreshUser } = useAuth()
  const [value, setValue] = useState(initialValue)
  const [errorKey, setErrorKey] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setValue(initialValue)
      setErrorKey(null)
    }
  }, [isOpen, initialValue])

  const save = async () => {
    const local = validateNickname(value)
    if (!local.ok) {
      setErrorKey(nicknameErrorKey(local.error))
      return
    }
    setSaving(true)
    setErrorKey(null)
    let saved: string
    try {
      saved = await setNickname(local.nickname)
    } catch (error) {
      setErrorKey(nicknameErrorKey(nicknameErrorCode(error)))
      setSaving(false)
      return
    }
    try {
      await refreshUser()
    } catch (error) {
      console.error('Could not refresh the session after saving the nickname:', error)
    }
    setSaving(false)
    onSaved?.(saved)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('nickname.title')} size="sm">
      <NicknameForm
        value={value}
        errorKey={errorKey}
        saving={saving}
        allowSkip={allowSkip}
        onChange={(next) => {
          setValue(next)
          setErrorKey(null)
        }}
        onShuffle={() => {
          setValue(randomNickname())
          setErrorKey(null)
        }}
        onSave={() => void save()}
        onCancel={onClose}
      />
    </Modal>
  )
}

export default NicknameDialog
