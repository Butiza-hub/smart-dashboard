const ZEN = {
  today: 'https://zenquotes.io/api/today',
  random: 'https://zenquotes.io/api/random',
}

async function fromZen(mode) {
  const res = await fetch(ZEN[mode])
  if (!res.ok) throw new Error('ZenQuotes failed')
  const [first] = await res.json()
  if (!first?.q || /too many requests/i.test(first.q)) throw new Error('ZenQuotes limit')
  return { text: first.q, author: first.a, source: 'ZenQuotes' }
}

async function fromDummy() {
  const res = await fetch('https://dummyjson.com/quotes/random')
  if (!res.ok) throw new Error('Fallback failed')
  const data = await res.json()
  if (!data?.quote) throw new Error('Fallback returned no quote')
  return { text: data.quote, author: data.author, source: 'DummyJSON' }
}

export default async (request) => {
  const mode = new URL(request.url).searchParams.get('mode') === 'random' ? 'random' : 'today'

  try {
    let quote
    try {
      quote = await fromZen(mode)
    } catch {
      quote = await fromDummy()
    }
    return Response.json(quote, {
      headers: { 'Cache-Control': mode === 'today' ? 'public, max-age=3600' : 'no-store' },
    })
  } catch {
    return Response.json({ error: 'Quotes are unavailable right now' }, { status: 502 })
  }
}