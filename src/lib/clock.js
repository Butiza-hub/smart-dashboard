export function toMinutes(time) {
  const [hours, minutes] = time.slice(11, 16).split(':').map(Number)

  return hours * 60 + minutes
}