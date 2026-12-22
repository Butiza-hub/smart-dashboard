import { describe, expect, it } from 'vitest'
import { localMinutes, toMinutes } from '../../src/lib/clock.js'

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

describe('localMinutes', () => {
  const utc = (hours, minutes) => Date.UTC(2026, 11, 22, hours, minutes)

  it.each([
    ['an afternoon in Johannesburg', utc(12, 0), 2 * 3600, 14 * 60],
    ['a time that spills past midnight', utc(23, 30), 2 * 3600, 90],
    ['a time before midnight in Los Angeles', utc(1, 0), -8 * 3600, 17 * 60],
  ])('gives local minutes for %s', (_label, now, offset, expected) => {
    expect(localMinutes(now, offset)).toBe(expected)
  })
})