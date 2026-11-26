import { useState } from 'react'
import useSettings from '../settings/useSettings.js'
import { REGIONS, MOVIE_LISTS } from '../settings/options.js'
import { searchPlaces } from '../lib/geocode.js'

const ROWS = [
  {
    name: 'unit',
    kind: 'buttons',
    title: 'Temperature unit',
    hint: 'Used on the landing tile and the Weather page.',
    options: [
      ['c', '°C'],
      ['f', '°F'],
    ],
  },
  {
    name: 'clock',
    kind: 'buttons',
    title: 'Clock format',
    hint: 'Used on the landing clock, the world clocks and the Weather page.',
    options: [
      ['24h', '24-hour'],
      ['12h', '12-hour'],
    ],
  },
  {
    name: 'newsRegion',
    kind: 'select',
    title: 'News region',
    hint: 'The region the News page opens with.',
    options: REGIONS,
  },
  {
    name: 'moviesList',
    kind: 'select',
    title: 'Movies list',
    hint: 'The list the Movies page opens with.',
    options: MOVIE_LISTS,
  },
]

function LocationSetting() {
  const { settings, setSetting } = useSettings()
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState({ status: 'idle', results: [] })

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

  function choose(place) {
    setSetting('location', {
      latitude: place.latitude,
      longitude: place.longitude,
      name: place.name,
    })
    setSearch({ status: 'idle', results: [] })
    setQuery('')
  }

  return (
    <div className="setting setting-stack">
      <div>
        <h2 className="setting-name">Weather location</h2>
        <p className="muted">
          Automatic uses your device location. A fixed city is used on the landing tile and
          as the Weather page’s starting point.
        </p>
      </div>

      <div className="location">
        <p className="label">
          // Current: {settings.location ? settings.location.name : 'Automatic (your device location)'}
        </p>

        <form className="search" onSubmit={onSearch}>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for a city…"
            aria-label="Search for a city to use as your weather location"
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
                <button type="button" onClick={() => choose(place)}>
                  {place.name}
                </button>
              </li>
            ))}
          </ul>
        )}

        {settings.location && (
          <button type="button" className="back" onClick={() => setSetting('location', null)}>
            Use my device location
          </button>
        )}
      </div>
    </div>
  )
}

export default function Settings() {
  const { settings, setSetting, resetSettings } = useSettings()

  return (
    <main className="wxpage">
      <div className="grid" />
      <section className="wx-panel">
        <p className="label">// Settings</p>

        {ROWS.map((row) => (
          <div className="setting" key={row.name}>
            <div>
              <h2 className="setting-name">{row.title}</h2>
              <p className="muted">{row.hint}</p>
            </div>

            {row.kind === 'buttons' ? (
              <div className="tabs">
                {row.options.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={settings[row.name] === value ? 'on' : ''}
                    aria-pressed={settings[row.name] === value}
                    onClick={() => setSetting(row.name, value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : (
              <select
                className="select"
                aria-label={row.title}
                value={settings[row.name]}
                onChange={(event) => setSetting(row.name, event.target.value)}
              >
                {row.options.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}

        <LocationSetting />

        <div className="setting-footer">
          <button type="button" className="back" onClick={resetSettings}>
            Reset to defaults
          </button>
        </div>

        <p className="muted credit">Settings are saved in this browser only.</p>
      </section>
    </main>
  )
}