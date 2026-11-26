export async function searchPlaces(name) {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search' +
    `?name=${encodeURIComponent(name)}&count=6&language=en&format=json`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Search failed')
  const data = await res.json()
  return (data.results ?? []).map((r) => ({
    id: r.id,
    latitude: r.latitude,
    longitude: r.longitude,
    name: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
  }))
}