import { describe, expect, it } from 'vitest'
import { getScene } from '../../src/lib/scene.js'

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
})