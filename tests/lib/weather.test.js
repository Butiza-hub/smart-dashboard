import { describe, expect, it } from 'vitest'
import { compass, percent, uvLevel } from '../../src/lib/weather.js'

describe('percent', () => {
  it.each([
    [0, '0%'],
    [35, '35%'],
    [100, '100%'],
  ])('shows %j as %s', (value, expected) => {
    expect(percent(value)).toBe(expected)
  })

  it.each([null, undefined])('shows a dash for %j', (value) => {
    expect(percent(value)).toBe('–')
  })
})

describe('compass', () => {
  it.each([
    [0, 'N'],
    [22, 'N'],
    [23, 'NE'],
    [45, 'NE'],
    [90, 'E'],
    [135, 'SE'],
    [180, 'S'],
    [225, 'SW'],
    [270, 'W'],
    [315, 'NW'],
    [350, 'N'],
    [360, 'N'],
  ])('turns %i degrees into %s', (degrees, expected) => {
    expect(compass(degrees)).toBe(expected)
  })

  it.each([null, undefined])('shows a dash for %j', (value) => {
    expect(compass(value)).toBe('–')
  })
})

describe('uvLevel', () => {
  it.each([
    [0, 'Low'],
    [2, 'Low'],
    [3, 'Moderate'],
    [5, 'Moderate'],
    [6, 'High'],
    [7, 'High'],
    [8, 'Very high'],
    [10, 'Very high'],
    [11, 'Extreme'],
    [14, 'Extreme'],
  ])('rates a UV index of %i as %s', (value, expected) => {
    expect(uvLevel(value)).toBe(expected)
  })
})
