import { describe, expect, it } from 'vitest'
import { decode, renderMarkup } from '@/test/renderWithProviders'
import NicknameForm, { type NicknameFormProps } from '../NicknameForm'

const noop = () => {}

function render(overrides: Partial<NicknameFormProps> = {}) {
  return decode(
    renderMarkup(
      <NicknameForm
        value="BlueRocket42"
        errorKey={null}
        saving={false}
        allowSkip={true}
        onChange={noop}
        onShuffle={noop}
        onSave={noop}
        onCancel={noop}
        {...overrides}
      />
    )
  )
}

describe('NicknameForm', () => {
  it('explains the nickname, keeps personal data private and shows the value', () => {
    const html = render()
    expect(html).toContain('This is the name other players see on the leaderboards.')
    expect(html).toContain('Tip: keep your real name and email private.')
    expect(html).toContain('Nickname')
    expect(html).toContain('value="BlueRocket42"')
    expect(html).toMatch(/maxlength="20"/i)
    expect(html).toContain('3 to 20 letters, numbers or underscores')
  })

  it('offers another suggestion, save and "Not now" on the first prompt', () => {
    const html = render()
    expect(html).toContain('Try another')
    expect(html).toContain('Save')
    expect(html).toContain('Not now')
    expect(html).not.toContain('Cancel')
  })

  it('shows "Cancel" instead of "Not now" from the profile', () => {
    const html = render({ allowSkip: false })
    expect(html).toContain('Cancel')
    expect(html).not.toContain('Not now')
  })

  it('shows the error message for the given key', () => {
    expect(render({ errorKey: 'nickname.errTaken' })).toContain('That nickname is already taken. Try another one.')
    expect(render()).not.toContain('already taken')
  })
})
