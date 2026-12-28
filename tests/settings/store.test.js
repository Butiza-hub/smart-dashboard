// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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

afterEach(() => {
  vi.restoreAllMocks()
})

describe('settings store', () => {
  it('starts with the defaults when nothing is saved', async () => {
    const { getSettings, DEFAULTS } = await loadStore()

    expect(getSettings()).toEqual(DEFAULTS)
  })

  it('restores valid saved settings', async () => {
    const saved = {
      unit: 'f',
      clock: '12h',
      newsRegion: 'africa',
      moviesList: 'popular',
      location: { latitude: -33.9, longitude: 18.4, name: 'Cape Town' },
    }
    const { getSettings } = await loadStore(saved)

    expect(getSettings()).toEqual(saved)
  })

  it.each([
    ['text that is not JSON', 'not json'],
    ['JSON null', 'null'],
    ['a JSON list', '[1, 2]'],
  ])('falls back to the defaults for %s', async (_label, raw) => {
    const { getSettings, DEFAULTS } = await loadStore(raw)

    expect(getSettings()).toEqual(DEFAULTS)
  })

  it('keeps the valid saved values and drops the tampered ones', async () => {
    const { getSettings, DEFAULTS } = await loadStore({
      unit: 'f',
      clock: 'sundial',
      newsRegion: 'mars',
      moviesList: 'popular',
      location: { latitude: 999, longitude: 0, name: 'Nowhere' },
    })

    expect(getSettings()).toEqual({ ...DEFAULTS, unit: 'f', moviesList: 'popular' })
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

  it.each([
    ['unit', 'kelvin'],
    ['clock', '48h'],
    ['newsRegion', 'mars'],
    ['moviesList', 'nonsense'],
    ['location', { latitude: 91, longitude: 0, name: 'North of the pole' }],
    ['location', { latitude: 0, longitude: 181, name: 'Past the date line' }],
    ['location', { latitude: 0, longitude: 0, name: '' }],
    ['location', 'Cape Town'],
  ])('rejects an invalid value for %s', async (name, value) => {
    const { getSettings, setSetting, DEFAULTS } = await loadStore()

    setSetting(name, value)

    expect(getSettings()).toEqual(DEFAULTS)
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('saves a valid change and tells subscribers', async () => {
    const { getSettings, setSetting, subscribe } = await loadStore()
    const listener = vi.fn()
    subscribe(listener)

    setSetting('unit', 'f')

    expect(getSettings().unit).toBe('f')
    expect(JSON.parse(localStorage.getItem(KEY)).unit).toBe('f')
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('goes back to the defaults on reset', async () => {
    const { getSettings, setSetting, resetSettings, DEFAULTS } = await loadStore()
    setSetting('unit', 'f')

    resetSettings()

    expect(getSettings()).toEqual(DEFAULTS)
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('still applies a setting when storage is blocked', async () => {
    const { getSettings, setSetting } = await loadStore()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    setSetting('clock', '12h')

    expect(getSettings().clock).toBe('12h')
  })
})