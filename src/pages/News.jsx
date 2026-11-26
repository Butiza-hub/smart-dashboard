import { useEffect, useState } from 'react'
import useSettings from '../settings/useSettings.js'
import { REGIONS } from '../settings/options.js'

function timeAgo(dateString) {
  const minutes = Math.round((Date.now() - Date.parse(dateString)) / 60000)
  if (Number.isNaN(minutes)) return ''
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  return `${Math.round(hours / 24)} d ago`
}

export default function News() {
  const { settings } = useSettings()
  const [region, setRegion] = useState(settings.newsRegion)
  const [result, setResult] = useState({ region: null, status: 'loading', items: [] })

  useEffect(() => {
    let cancelled = false

    fetch(`/api/news?region=${region}`)
      .then((res) => {
        if (!res.ok) throw new Error('News request failed')
        return res.json()
      })
      .then((data) => {
        if (!cancelled) setResult({ region, status: 'ready', items: data.items })
      })
      .catch(() => {
        if (!cancelled) setResult({ region, status: 'error', items: [] })
      })

    return () => {
      cancelled = true
    }
  }, [region])

  const loading = result.region !== region
  const regionLabel = REGIONS.find(([key]) => key === region)[1]

  return (
    <main className="wxpage">
      <div className="grid" />
      <section className="wx-panel wide">
        <p className="label">// News · {regionLabel}</p>

        <div className="tabs regions">
          {REGIONS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={region === key ? 'on' : ''}
              onClick={() => setRegion(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && <p className="muted note">Loading headlines…</p>}
        {!loading && result.status === 'error' && (
          <p className="muted note">News is unavailable right now. Try again in a moment.</p>
        )}

        {!loading && result.status === 'ready' && (
          <ul className="newslist">
            {result.items.map((story) => (
              <li key={story.link} className={`story${story.image ? '' : ' noimg'}`}>
                {story.image && <img src={story.image} alt="" loading="lazy" />}
                <a href={story.link} target="_blank" rel="noopener noreferrer">
                  <h3>{story.title}</h3>
                  <p className="muted">{story.summary}</p>
                  <span className="when">{timeAgo(story.published)}</span>
                </a>
              </li>
            ))}
          </ul>
        )}

        <p className="muted credit">
          News from{' '}
          <a href="https://www.bbc.co.uk/news" target="_blank" rel="noopener noreferrer">
            BBC News
          </a>
        </p>
      </section>
    </main>
  )
}