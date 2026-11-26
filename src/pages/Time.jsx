import { useState, useEffect, useMemo } from 'react'
import useSettings from '../settings/useSettings.js'
import { timeFormatter, timeParts } from '../settings/format.js'

const CITIES = [
  { name: 'Johannesburg', zone: 'Africa/Johannesburg' },
  { name: 'London', zone: 'Europe/London' },
  { name: 'New York', zone: 'America/New_York' },
  { name: 'Tokyo', zone: 'Asia/Tokyo' },
]

const LOCAL_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone

function makeFormats(zone, clock) {
  return {
    hm: timeFormatter(clock, zone),
    day: new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }),
    key: new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }),
    offset: new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      timeZoneName: 'shortOffset',
    }),
  }
}

const LOCAL_KEY = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
const localIsListed = CITIES.some((city) => city.zone === LOCAL_ZONE)

// If the visitor's own zone is one of the cities, that city is tagged "Your time".
// Otherwise a separate "Your time" card comes first.
function buildClocks(clock) {
  return [
    ...(localIsListed
      ? []
      : [
          {
            name: 'Your time',
            detail: LOCAL_ZONE.replace(/_/g, ' '),
            formats: makeFormats(undefined, clock),
          },
        ]),
    ...CITIES.map((city) => ({
      name: city.name,
      detail: city.zone === LOCAL_ZONE ? 'Your time' : null,
      formats: makeFormats(city.zone, clock),
    })),
  ]
}

function relativeDay(zoneKey, localKey) {
  if (zoneKey > localKey) return 'Tomorrow'
  if (zoneKey < localKey) return 'Yesterday'
  return 'Today'
}

export default function Time() {
  const [now, setNow] = useState(() => new Date())
  const { settings } = useSettings()
  const clocks = useMemo(() => buildClocks(settings.clock), [settings.clock])

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const localKey = LOCAL_KEY.format(now)
  const seconds = String(now.getSeconds()).padStart(2, '0')

  return (
    <main className="wxpage">
      <div className="grid" />
      <section className="wx-panel">
        <p className="label">// World clock</p>
        <div className="worldgrid">
          {clocks.map(({ name, detail, formats }) => {
            const offset =
              formats.offset.formatToParts(now).find((part) => part.type === 'timeZoneName')
                ?.value ?? ''
            const { time, period } = timeParts(formats.hm, now)
            return (
              <div className="clockcard" key={name}>
                <span className="label">
                  {name}
                  {detail ? ` · ${detail}` : ''}
                </span>
                <span className="wtime">
                  {time}
                  <span className="ws">:{seconds}</span>
                  {period && <span className="period">{period}</span>}
                </span>
                <span className="muted">
                  {formats.day.format(now)} · {relativeDay(formats.key.format(now), localKey)} · {offset}
                </span>
              </div>
            )
          })}
        </div>
      </section>
    </main>
  )
}