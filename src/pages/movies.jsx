import { useEffect, useState } from 'react'
import useSettings from '../settings/useSettings.js'
import { MOVIE_LISTS } from '../settings/options.js'

// The country part of the browser language (for example "ZA" from "en-ZA"),
// used for the "Now playing" and "Upcoming" lists.
const REGION = (navigator.language.split('-')[1] ?? '').toUpperCase()

export default function Movies() {
  const { settings } = useSettings()
  const [list, setList] = useState(settings.moviesList)
  const [result, setResult] = useState({ list: null, status: 'loading', movies: [] })

  useEffect(() => {
    let cancelled = false

    fetch(`/api/movies?list=${list}&region=${REGION}`)
      .then((res) => {
        if (!res.ok) throw new Error('Movie request failed')
        return res.json()
      })
      .then((data) => {
        if (!cancelled) setResult({ list, status: 'ready', movies: data.movies })
      })
      .catch(() => {
        if (!cancelled) setResult({ list, status: 'error', movies: [] })
      })

    return () => {
      cancelled = true
    }
  }, [list])

  const loading = result.list !== list
  const listLabel = MOVIE_LISTS.find(([key]) => key === list)[1]

  return (
    <main className="wxpage">
      <div className="grid" />
      <section className="wx-panel wide">
        <p className="label">// Movies · {listLabel}</p>

        <div className="tabs regions">
          {MOVIE_LISTS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={list === key ? 'on' : ''}
              onClick={() => setList(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && <p className="muted note">Loading movies…</p>}
        {!loading && result.status === 'error' && (
          <p className="muted note">Movies are unavailable right now. Try again in a moment.</p>
        )}

        {!loading && result.status === 'ready' && (
          <ul className="posters">
            {result.movies.map((movie) => (
              <li className="poster" key={movie.id}>
                <a
                  href={`https://www.themoviedb.org/movie/${movie.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {movie.poster ? (
                    <img src={movie.poster} alt={`Poster for ${movie.title}`} loading="lazy" />
                  ) : (
                    <div className="noposter muted">No poster</div>
                  )}
                  <h3>{movie.title}</h3>
                  <p className="meta">
                    {movie.released.slice(0, 4)}
                    {movie.rating ? <span className="rate"> · ★ {movie.rating}</span> : null}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        )}

        <p className="muted credit">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </section>
    </main>
  )
}