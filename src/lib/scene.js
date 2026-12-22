import { localMinutes, toMinutes } from './clock.js'

const FADE_MINUTES = 60
const FALLBACK = { sunrise: 6 * 60, sunset: 18 * 60 }

const clamp = (value) => Math.min(1, Math.max(0, value))

export function getScene({ minutes, sunrise, sunset }) {
  const sun = sunrise == null || sunset == null ? FALLBACK : { sunrise, sunset }
  const afterSunrise = clamp((minutes - sun.sunrise) / FADE_MINUTES + 0.5)
  const beforeSunset = clamp((sun.sunset - minutes) / FADE_MINUTES + 0.5)
  const dayAmount = Math.min(afterSunrise, beforeSunset)

  return { nightOpacity: 1 - dayAmount }
}

export function sceneFor({ now, offsetSeconds, sunrise, sunset }) {
  return getScene({
    minutes: localMinutes(now, offsetSeconds),
    sunrise: toMinutes(sunrise),
    sunset: toMinutes(sunset),
  })
}
