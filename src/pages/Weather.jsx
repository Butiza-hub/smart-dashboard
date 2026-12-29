import { useState } from 'react'
import useWeather from '../hooks/useWeather.js'
import useSettings from '../settings/useSettings.js'
import { formatHM } from '../settings/format.js'
import { searchPlaces } from '../lib/geocode.js'
import { percent, compass, uvLevel } from '../lib/weather.js'
import './Landing.css'

const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long' })
const shortWeekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })

const toDate = (iso) => new Date(`${iso}T12:00:00`)

const tabs = [
  ['today', 'Today'],
  ['tomorrow', 'Tomorrow'],
  ['week', '7 days'],
]

export default function Weather() {
  const [view, setView] = useState('today')
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState({ status: 'idle', results: [] })
  const [refused, setRefused] = useState(false)
  const weather = useWeather(selected)
  const { settings } = useSettings()

  // Times from the weather service are local 'YYYY-MM-DDTHH:MM' strings.
  const hm = (iso) => formatHM(iso ? iso.slice(11, 16) : null, settings.clock)

  // The place shown when nothing has been searched: the fixed city from Settings,
  // the device, or Johannesburg until the location is shared.
  const homeName = settings.location
    ? settings.location.name
    : weather.fallback
      ? 'Johannesburg'
      : 'Your location'
  const homeShort = settings.location ? settings.location.name.split(',')[0] : 'home'

  const ready = weather.status === 'ready'
  const shown = ready ? view : 'today'
  const today = ready ? weather.days[0] : null
  const tomorrow = ready ? weather.days[1] : null

  async function onSearch(event) {
    event.preventDefault()
    const text = query.trim()
    if (text.length < 2) return
    setSearch({ status: 'loading', results: [] })
    try {
      const results = await searchPlaces(text)
      setSearch({ status: 'done', results })
    } catch {
      setSearch({ status: 'error', results: [] })
    }
  }

  function pick(place) {
    setSelected(place)
    setSearch({ status: 'idle', results: [] })
    setQuery('')
    setView('today')
  }

  function backToHome() {
    setSelected(null)
    setView('today')
  }

  async function shareLocation() {
    setRefused(!(await weather.requestLocation()))
  }

  let body
  if (shown === 'week') {
    body = (
      <>
        <p className="label">// 7 days · precip. chance</p>
        <ul className="week">
          {weather.days.map((d, i) => (
            <li key={d.date}>
              <span className="wd">{i === 0 ? 'Today' : shortWeekdayFormat.format(toDate(d.date))}</span>
              <span className="wc">{d.condition}</span>
              <span className="wp">{percent(d.chance)}</span>
              <span className="wt">
                {d.max}° / {d.min}°
              </span>
            </li>
          ))}
        </ul>
      </>
    )
  } else if (shown === 'tomorrow') {
    body = (
      <>
        <p className="label">
          // Tomorrow · {weekdayFormat.format(toDate(tomorrow.date))}{' '}
          {dateFormat.format(toDate(tomorrow.date))}
        </p>
        <p className="big">
          {tomorrow.max}° <span className="muted">/ {tomorrow.min}° · {tomorrow.condition}</span>
        </p>
        <p className="muted detail">Precipitation chance: {percent(tomorrow.chance)}</p>
      </>
    )
  } else {
    body = (
      <>
        <p className="label">// Today</p>
        <p className="big">
          {ready ? (
            <>
              {today.max}° <span className="muted">/ {today.min}° · {today.condition}</span>
            </>
          ) : (
            <span className="muted">
              {weather.status === 'loading' ? 'Loading…' : 'Weather unavailable'}
            </span>
          )}
        </p>
        {ready && (
          <>
            <p className="muted detail">
              Right now: {weather.temperature}° · {weather.condition}
            </p>
            <p className="muted detail">Precipitation chance: {percent(today.chance)}</p>

            <p className="label section">// Next 24 hours</p>
            <div className="hours">
              {weather.hours.map((h) => (
                <div className="hour" key={h.time}>
                  <span className="muted">{hm(h.time)}</span>
                  <span className="ht">{h.temperature}°</span>
                  <span className="hp">{percent(h.chance)}</span>
                </div>
              ))}
            </div>

            <p className="label section">// Details</p>
            <div className="cards">
              <div className="card">
                <span className="label">Wind</span>
                <span className="cv">
                  {weather.windSpeed} km/h {compass(weather.windDirection)}
                </span>
              </div>
              <div className="card">
                <span className="label">Humidity</span>
                <span className="cv">{weather.humidity}%</span>
              </div>
              <div className="card">
                <span className="label">UV index</span>
                <span className="cv">
                  {today.uv == null ? '–' : `${today.uv} · ${uvLevel(today.uv)}`}
                </span>
              </div>
              <div className="card">
                <span className="label">Feels like</span>
                <span className="cv">{weather.feelsLike}°</span>
              </div>
              <div className="card">
                <span className="label">Sunrise</span>
                <span className="cv">{hm(today.sunrise)}</span>
              </div>
              <div className="card">
                <span className="label">Sunset</span>
                <span className="cv">{hm(today.sunset)}</span>
              </div>
            </div>
          </>
        )}
      </>
    )
  }

  return (
    <main className="wxpage">
      <div className="grid" />
      <section className="wx-panel">
        <form className="search" onSubmit={onSearch}>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a city…"
            aria-label="Search for a city"
          />
          <button type="submit">Search</button>
        </form>

        {search.status === 'loading' && <p className="muted note">Searching…</p>}
        {search.status === 'error' && <p className="muted note">Search unavailable. Try again.</p>}
        {search.status === 'done' && search.results.length === 0 && (
          <p className="muted note">No cities found.</p>
        )}
        {search.results.length > 0 && (
          <ul className="results">
            {search.results.map((place) => (
              <li key={place.id}>
                <button type="button" onClick={() => pick(place)}>
                  {place.name}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="viewing">
          <p className="label">
            // Showing: {selected ? selected.name : homeName}
            {selected || settings.location ? ' · local times' : ''}
          </p>
          {selected && (
            <button type="button" className="back" onClick={backToHome}>
              ← Back to {homeShort}
            </button>
          )}
        </div>

        {ready && weather.fallback && (
          <button type="button" className="locate" onClick={shareLocation}>
            Use my location
          </button>
        )}
        {refused && <p className="muted note">Location isn’t available, so this is Johannesburg.</p>}

        <div className="tabs">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={shown === key ? 'on' : ''}
              onClick={() => setView(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="info-body">{body}</div>
        <p className="muted credit">Weather data by Open-Meteo.com</p>
      </section>
    </main>
  )
}
