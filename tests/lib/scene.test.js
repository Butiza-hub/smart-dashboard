import { describe, expect, it } from 'vitest'
import { getScene, sceneFor } from '../../src/lib/scene.js'

const day = { sunrise: 6 * 60 + 47, sunset: 19 * 60 + 3 }

describe('getScene', () => {
  it('is fully night at 02:00', () => {
    const scene = getScene({ minutes: 2 * 60, ...day })

    expect(scene.nightOpacity).toBe(1)
  })

  it('is fully day at 13:00', () => {
    const scene = getScene({ minutes: 13 * 60, ...day })

    expect(scene.nightOpacity).toBe(0)
  })

  it('is half night at the moment of sunrise', () => {
    const scene = getScene({ minutes: day.sunrise, ...day })

    expect(scene.nightOpacity).toBe(0.5)
  })

  it('is half night at the moment of sunset', () => {
    const scene = getScene({ minutes: day.sunset, ...day })

    expect(scene.nightOpacity).toBe(0.5)
  })

  it('assumes 06:00 to 18:00 when sunrise and sunset are missing', () => {
    const missing = { sunrise: null, sunset: null }

    expect(getScene({ minutes: 13 * 60, ...missing }).nightOpacity).toBe(0)
    expect(getScene({ minutes: 2 * 60, ...missing }).nightOpacity).toBe(1)
  })
})

describe('sceneFor', () => {
  it('uses the place’s own clock, not UTC', () => {
    const scene = sceneFor({
      now: Date.UTC(2026, 11, 22, 5, 0),
      offsetSeconds: 8 * 3600,
      sunrise: '2026-12-22T05:02',
      sunset: '2026-12-22T19:15',
    })

    expect(scene.nightOpacity).toBe(0)
  })
})