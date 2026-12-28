import { describe, expect, it } from 'vitest'
import { relativeDay } from '../../src/lib/day.js'

describe('relativeDay', () => {
  it.each([
    ['2026-12-28', '2026-12-28', 'Today'],
    ['2026-12-29', '2026-12-28', 'Tomorrow'],
    ['2026-12-27', '2026-12-28', 'Yesterday'],
    ['2027-01-01', '2026-12-31', 'Tomorrow'],
    ['2026-11-30', '2026-12-01', 'Yesterday'],
  ])('compares %s with %s as %s', (zoneKey, localKey, expected) => {
    expect(relativeDay(zoneKey, localKey)).toBe(expected)
  })
})
