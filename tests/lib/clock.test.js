import { describe, expect, it } from 'vitest'
import { toMinutes } from '../../src/lib/clock.js'

describe('toMinutes', () => {
  it('turns a local time string into minutes since midnight', () => {
    expect(toMinutes('2026-12-22T06:47')).toBe(6 * 60 + 47)
  })

  it.each([null, undefined, '', 'nonsense'])(
    'returns null for the unusable value %j',
    (value) => {
      expect(toMinutes(value)).toBeNull()
    },
  )
})