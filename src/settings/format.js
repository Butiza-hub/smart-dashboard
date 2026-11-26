// Builds a time formatter for the chosen clock style ('24h' or '12h').
export function timeFormatter(clock, timeZone) {
  return new Intl.DateTimeFormat(clock === '12h' ? 'en-US' : 'en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    ...(clock === '12h' ? { hour12: true } : { hourCycle: 'h23' }),
  })
}

// Splits a formatted time into "05:42" and "PM" (the period is empty in 24-hour mode).
export function timeParts(formatter, date) {
  const parts = formatter.formatToParts(date)
  const get = (type) => parts.find((part) => part.type === type)?.value ?? ''
  return { time: `${get('hour')}:${get('minute')}`, period: get('dayPeriod') }
}

// Formats an 'HH:MM' string (24-hour) in the chosen clock style.
export function formatHM(hhmm, clock) {
  if (!hhmm) return '–'
  if (clock !== '12h') return hhmm
  const [hours, minutes] = hhmm.split(':').map(Number)
  const period = hours >= 12 ? 'PM' : 'AM'
  const hour = hours % 12 === 0 ? 12 : hours % 12
  return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`
}