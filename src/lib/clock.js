export function toMinutes(time) {
  const match = /T(\d{2}):(\d{2})/.exec(time)
  if (!match) return null

  return Number(match[1]) * 60 + Number(match[2])
}

export function localMinutes(now, offsetSeconds) {
  const localMs = now + offsetSeconds * 1000

  return Math.floor(localMs / 60000) % 1440
}