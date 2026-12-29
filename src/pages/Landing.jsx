import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import useWeather from '../hooks/useWeather.js'
import useSettings from '../settings/useSettings.js'
import { timeFormatter, timeParts } from '../settings/format.js'
import SceneBackground from '../components/SceneBackground.jsx'
import { getScene, sceneFor } from '../lib/scene.js'
import { toMinutes } from '../lib/clock.js'
import './Landing.css'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

// ?hour=3 or ?hour=13.5 previews the scene at that hour of the place's day.
function hourFromQuery(params) {
  const raw = params.get('hour')
  if (raw === null || raw.trim() === '') return null
  const hour = Number(raw)
  return Number.isFinite(hour) && hour >= 0 && hour < 24 ? hour : null
}

export default function Landing() {
  const [now, setNow] = useState(() => new Date())
  const [params] = useSearchParams()
  const weather = useWeather()
  const { settings } = useSettings()
  const [refused, setRefused] = useState(false)

  const formatter = useMemo(() => timeFormatter(settings.clock), [settings.clock])
  const { time, period } = timeParts(formatter, now)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const ready = weather.status === 'ready'
  // With a fixed city, or before the location is shared, the tile names the city.
  const cityName =
    ready && (settings.location || weather.fallback) ? weather.place.split(',')[0] : null

  // The scene follows the place's own clock once the weather has loaded.
  // Until then it follows this device's clock, with 06:00 to 18:00 as daylight.
  const today = ready ? weather.days[0] : null
  const deviceOffset = -now.getTimezoneOffset() * 60
  const previewHour = hourFromQuery(params)
  const scene =
    previewHour === null
      ? sceneFor({
          now: now.getTime(),
          offsetSeconds: ready ? (weather.utcOffsetSeconds ?? deviceOffset) : deviceOffset,
          sunrise: today?.sunrise ?? null,
          sunset: today?.sunset ?? null,
        })
      : getScene({
          minutes: Math.round(previewHour * 60),
          sunrise: toMinutes(today?.sunrise),
          sunset: toMinutes(today?.sunset),
        })

  async function shareLocation() {
    setRefused(!(await weather.requestLocation()))
  }

  return (
    <main className="landing">
      <SceneBackground nightOpacity={scene.nightOpacity} />
      <div className="grid" />
      <div className="glow" />

      <section className="panel panel-time">
        <p className="label">// {dateFormat.format(now)}</p>
        <h1 className="clock">
          {time}
          {period && <span className="period">{period}</span>}
        </h1>
        {ready && weather.fallback && (
          <button type="button" className="locate" onClick={shareLocation}>
            Use my location
          </button>
        )}
        {refused && <p className="muted">Location isn’t available, so this is Johannesburg.</p>}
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
