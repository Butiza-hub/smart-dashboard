// Both keys are dates written as YYYY-MM-DD, so they compare correctly as text.
export function relativeDay(zoneKey, localKey) {
  if (zoneKey > localKey) return 'Tomorrow'
  if (zoneKey < localKey) return 'Yesterday'
  return 'Today'
}
