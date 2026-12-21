const ENDPOINTS = {
  'now-playing': '/movie/now_playing',
  trending: '/trending/movie/day',
  popular: '/movie/popular',
  upcoming: '/movie/upcoming',
  'top-rated': '/movie/top_rated',
}

export default async (request) => {
  const url = new URL(request.url)
  const list = url.searchParams.get('list') ?? 'now-playing'
  const path = Object.hasOwn(ENDPOINTS, list) ? ENDPOINTS[list] : undefined

  if (!path) {
    return Response.json({ error: 'Unknown list' }, { status: 400 })
  }

  const key = process.env.TMDB_API_KEY
  if (!key) {
    return Response.json({ error: 'The movie service is not configured' }, { status: 500 })
  }

  const params = new URLSearchParams({ api_key: key, language: 'en-US', page: '1' })
  const region = (url.searchParams.get('region') ?? '').toUpperCase()
  if (/^[A-Z]{2}$/.test(region)) params.set('region', region)

  try {
    const res = await fetch(`https://api.themoviedb.org/3${path}?${params}`)
    if (!res.ok) throw new Error(`TMDB returned ${res.status}`)
    const data = await res.json()

    const movies = (data.results ?? []).slice(0, 20).map((movie) => ({
      id: movie.id,
      title: movie.title,
      overview: movie.overview,
      poster: movie.poster_path ? `https://image.tmdb.org/t/p/w342${movie.poster_path}` : null,
      rating: movie.vote_average ? Math.round(movie.vote_average * 10) / 10 : null,
      released: movie.release_date ?? '',
    }))

    return Response.json(
      { list, movies },
      { headers: { 'Cache-Control': 'public, max-age=1800' } },
    )
  } catch {
    return Response.json({ error: 'Movies are unavailable right now' }, { status: 502 })
  }
}