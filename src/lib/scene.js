const FADE_MINUTES = 60

const clamp = (value) => Math.min(1, Math.max(0, value))

export function getScene({ minutes, sunrise, sunset }) {
  const afterSunrise = clamp((minutes - sunrise) / FADE_MINUTES + 0.5)
  const beforeSunset = clamp((sunset - minutes) / FADE_MINUTES + 0.5)
  const dayAmount = Math.min(afterSunrise, beforeSunset)

  return { nightOpacity: 1 - dayAmount }
}