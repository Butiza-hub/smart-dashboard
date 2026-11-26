import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import useWeather from '../hooks/useWeather.js'
import useSettings from '../settings/useSettings.js'
import { timeFormatter, timeParts } from '../settings/format.js'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export default function Landing() {
  const [now, setNow] = useState(() => new Date())
  const weather = useWeather()
  const { settings } = useSettings()

  const formatter = useMemo(() => timeFormatter(settings.clock), [settings.clock])
  const { time, period } = timeParts(formatter, now)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const ready = weather.status === 'ready'
  // With a fixed city chosen in Settings, the tile names it.
  const cityName = ready && settings.location ? weather.place.split(',')[0] : null

  return (
    <main className="landing">
      <div className="grid" />
      <div className="glow" />

      <section className="panel panel-time">
        <p className="label">// {dateFormat.format(now)}</p>
        <h1 className="clock">
          {time}
          {period && <span className="period">{period}</span>}
        </h1>
      </section>

      <Link to="/weather" className="temp-box" aria-label="Open the full weather forecast">
        <span className="label">// Weather{cityName ? ` · ${cityName}` : ''}</span>
        {ready ? (
          <>
            <span className="temp">{weather.temperature}°</span>
            <span className="muted">{weather.condition}</span>
          </>
        ) : (
          <span className="muted">
            {weather.status === 'loading' ? 'Loading…' : 'Unavailable'}
          </span>
        )}
      </Link>
    </main>
  )
}