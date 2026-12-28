// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FullscreenButton from '../../src/components/FullscreenButton.jsx'

// jsdom has no full screen or screen orientation, so we fake both.
function fakeBrowser({ supported = true } = {}) {
  let element = null
  const portraitListeners = []
  const change = (next) => {
    element = next
    document.dispatchEvent(new Event('fullscreenchange'))
  }

  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: supported })
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element })
  document.documentElement.requestFullscreen = vi.fn(async () => change(document.documentElement))
  document.exitFullscreen = vi.fn(async () => change(null))
  vi.stubGlobal('matchMedia', () => ({
    addEventListener: (_type, listener) => portraitListeners.push(listener),
    removeEventListener: () => {},
  }))

  return {
    turnToPortrait: () => portraitListeners.forEach((listener) => listener({ matches: true })),
  }
}

const click = (name) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }))
  })

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('FullscreenButton', () => {
  it('shows nothing when full screen is not supported', () => {
    fakeBrowser({ supported: false })

    const { container } = render(<FullscreenButton />)

    expect(container.innerHTML).toBe('')
  })

  it('enters and leaves full screen', async () => {
    fakeBrowser()
    render(<FullscreenButton />)

    await click('Enter full screen')
    expect(document.documentElement.requestFullscreen).toHaveBeenCalledTimes(1)

    await click('Exit full screen')
    expect(document.exitFullscreen).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Enter full screen' })).toBeTruthy()
  })

  it('leaves full screen when the device turns to portrait', async () => {
    const browser = fakeBrowser()
    render(<FullscreenButton />)
    await click('Enter full screen')

    await act(async () => browser.turnToPortrait())

    expect(document.exitFullscreen).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Enter full screen' })).toBeTruthy()
  })

  it('stays as it was when the browser refuses', async () => {
    fakeBrowser()
    document.documentElement.requestFullscreen = vi.fn().mockRejectedValue(new Error('refused'))
    render(<FullscreenButton />)

    await click('Enter full screen')

    expect(screen.getByRole('button', { name: 'Enter full screen' })).toBeTruthy()
  })
})
