import { useEffect, useState } from 'react'

const SOURCE_LINKS = {
  ZenQuotes: 'https://zenquotes.io/',
  DummyJSON: 'https://dummyjson.com/',
}

async function loadQuote(mode) {
  const res = await fetch(`/api/quote?mode=${mode}`)
  if (!res.ok) throw new Error('Quote request failed')
  return res.json()
}

export default function Inspiration() {
  const [state, setState] = useState({ status: 'loading', mode: 'today', quote: null })

  useEffect(() => {
    let cancelled = false

    loadQuote('today')
      .then((quote) => {
        if (!cancelled) setState({ status: 'ready', mode: 'today', quote })
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error', mode: 'today', quote: null })
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function another() {
    setState((current) => ({ ...current, status: 'loading' }))
    try {
      const quote = await loadQuote('random')
      setState({ status: 'ready', mode: 'random', quote })
    } catch {
      setState({ status: 'error', mode: 'random', quote: null })
    }
  }

  const source = state.quote?.source ?? 'ZenQuotes'

  return (
    <main className="wxpage">
      <div className="grid" />
      <section className="wx-panel">
        <p className="label">
          // Inspiration · {state.mode === 'today' ? 'Quote of the day' : 'Random quote'}
        </p>

        <div className="quote-body">
          {state.status === 'loading' && <p className="muted note">Loading…</p>}
          {state.status === 'error' && (
            <p className="muted note">Quotes are unavailable right now. Try again in a moment.</p>
          )}
          {state.status === 'ready' && (
            <>
              <blockquote className="quote">“{state.quote.text}”</blockquote>
              <p className="label quote-author">— {state.quote.author}</p>
            </>
          )}
        </div>

        <button
          type="button"
          className="back"
          onClick={another}
          disabled={state.status === 'loading'}
        >
          Another quote
        </button>

        <p className="muted credit">
          Quotes from{' '}
          <a href={SOURCE_LINKS[source]} target="_blank" rel="noopener noreferrer">
            {source}
          </a>
        </p>
      </section>
    </main>
  )
}