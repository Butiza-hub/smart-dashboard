// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

const KEY = 'smart-dashboard-settings'

// The store reads localStorage once, when it is first imported,
// so every test loads a fresh copy of it.
async function loadStore(saved) {
  vi.resetModules()
  localStorage.clear()
  if (saved !== undefined) {
    localStorage.setItem(KEY, typeof saved === 'string' ? saved : JSON.stringify(saved))
  }
  return import('../../src/settings/store.js')
}

beforeEach(() => {
  localStorage.clear()
})

describe('settings store', () => {
  it('starts with the defaults when nothing is saved', async () => {
    const { getSettings, DEFAULTS } = await loadStore()

    expect(getSettings()).toEqual(DEFAULTS)
  })

  it.each(['nonsense', 'constructor', 'toString', '__proto__'])(
    'ignores the unknown setting "%s"',
    async (name) => {
      const { getSettings, setSetting, DEFAULTS } = await loadStore()

      setSetting(name, 'x')

      expect(getSettings()).toEqual(DEFAULTS)
      expect(localStorage.getItem(KEY)).toBeNull()
    },
  )
})