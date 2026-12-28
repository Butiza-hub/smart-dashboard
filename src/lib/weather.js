export const percent = (value) => (value == null ? '–' : `${value}%`)

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
export const compass = (degrees) =>
  Number.isFinite(degrees) ? COMPASS[Math.round(degrees / 45) % 8] : '–'

export const uvLevel = (value) => {
  if (value < 3) return 'Low'
  if (value < 6) return 'Moderate'
  if (value < 8) return 'High'
  if (value < 11) return 'Very high'
  return 'Extreme'
}
