import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { CheckSummary, Stars, SubmitButton, TopBar, checkAnnouncement } from '../ui/Hud'
import { DEFAULT_TEXT } from '../ui/text'

const noop = () => {}
const bar = (soundOn: boolean) =>
  renderToStaticMarkup(
    <TopBar
      text={DEFAULT_TEXT} levelName="Easy" meter={{ percent: 0, ratio: '0/1', extra: 0 } as never} seconds={0}
      ghostAvailable={false} ghostOn={false} ghostUsed={false} soundOn={soundOn}
      onGhost={noop} onSound={noop} onCheck={noop} onReset={noop} onBack={noop}
    />,
  )

describe('HUD glyphs', () => {
  it('filled and empty stars differ and match the count', () => {
    const html = (n: 0 | 1 | 2 | 3) => renderToStaticMarkup(<Stars n={n} label="Stars" />)
    expect(html(1)).toContain('\u2605\u2606\u2606')
    expect(html(3)).toContain('\u2605\u2605\u2605')
    expect(html(0)).toContain('\u2606\u2606\u2606')
  })
  it('sound toggle label differs by state', () => {
    expect(bar(true)).toContain('On<')
    expect(bar(false)).toContain('Off<')
  })
  it('check dialog summary renders real middle dots, not escape text', () => {
    const html = renderToStaticMarkup(<CheckSummary percent={80} ratio="4/5" extra={2} text={DEFAULT_TEXT} />)
    expect(html).toContain('80% \u00B7 4/5 \u00B7 extra: 2')
    expect(html).not.toContain('\\u00B7')
  })
  it('contains no replacement or question-mark glyphs', () => {
    expect(bar(true)).not.toMatch(/\uFFFD|\?\?/)
})
  it('submit button is disabled for an empty build and enabled otherwise', () => {
    expect(renderToStaticMarkup(<SubmitButton label="Submit" disabled onClick={noop} />)).toContain('disabled')
    expect(renderToStaticMarkup(<SubmitButton label="Submit" disabled={false} onClick={noop} />)).not.toContain('disabled')
  })
  it('check announcement includes tier, percent and ratio', () => {
    expect(checkAnnouncement('ALMOST THERE!', 80, '4/5')).toBe('ALMOST THERE! 80% 4/5')
  })
})
