import { useTranslation } from 'react-i18next'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import { NICKNAME_MAX_LENGTH } from '@/utils/nicknameShared'

export interface NicknameFormProps {
  value: string
  /** i18n key of the error to show, or null. */
  errorKey: string | null
  saving: boolean
  /** First-time prompt: "Not now" instead of "Cancel". */
  allowSkip: boolean
  onChange: (value: string) => void
  onShuffle: () => void
  onSave: () => void
  onCancel: () => void
}

/** The nickname field and its buttons (presentational; NicknameDialog owns the state). */
const NicknameForm = ({ value, errorKey, saving, allowSkip, onChange, onShuffle, onSave, onCancel }: NicknameFormProps) => {
  const { t } = useTranslation()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSave()
      }}
      className="space-y-4"
    >
      <p className="text-text-secondary">{t('nickname.body')}</p>
      <p className="text-sm text-text-secondary">{t('nickname.tip')}</p>
      <div>
        <Input
          label={t('nickname.label')}
          value={value}
          maxLength={NICKNAME_MAX_LENGTH}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
          error={errorKey ? t(errorKey) : undefined}
        />
        <p className="mt-1 text-xs text-text-secondary">{t('nickname.hint')}</p>
      </div>
      <div className="flex flex-wrap gap-2 justify-end">
        <Button type="button" variant="secondary" size="sm" onClick={onShuffle} disabled={saving}>
          🎲 {t('nickname.shuffle')}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onCancel} disabled={saving}>
          {allowSkip ? t('nickname.notNow') : t('common.cancel')}
        </Button>
        <Button type="submit" size="sm" isLoading={saving}>
          {t('common.save')}
        </Button>
      </div>
    </form>
  )
}

export default NicknameForm
