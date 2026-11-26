import { XMLParser } from 'fast-xml-parser'

const FEEDS = {
  world: 'https://feeds.bbci.co.uk/news/world/rss.xml',
  africa: 'https://feeds.bbci.co.uk/news/world/africa/rss.xml',
  europe: 'https://feeds.bbci.co.uk/news/world/europe/rss.xml',
  asia: 'https://feeds.bbci.co.uk/news/world/asia/rss.xml',
  'middle-east': 'https://feeds.bbci.co.uk/news/world/middle_east/rss.xml',
  'us-canada': 'https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml',
  'latin-america': 'https://feeds.bbci.co.uk/news/world/latin_america/rss.xml',
  uk: 'https://feeds.bbci.co.uk/news/uk/rss.xml',
}

// Only plain https addresses are passed on to the page.
function safeUrl(value) {
  try {
    const url = new URL(String(value))
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export default async (request) => {
  const region = new URL(request.url).searchParams.get('region') ?? 'world'
  const feed = FEEDS[region]

  if (!feed) {
    return Response.json({ error: 'Unknown region' }, { status: 400 })
  }

  try {
    const res = await fetch(feed)
    if (!res.ok) throw new Error(`Feed returned ${res.status}`)

    const xml = await res.text()
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' })
    const raw = parser.parse(xml)?.rss?.channel?.item ?? []
    const list = Array.isArray(raw) ? raw : [raw]

    const items = list
      .map((item) => ({
        title: String(item.title ?? ''),
        summary: String(item.description ?? ''),
        link: safeUrl(item.link),
        published: String(item.pubDate ?? ''),
        image: safeUrl(item['media:thumbnail']?.['@_url']),
      }))
      .filter((story) => story.link && story.title)
      .slice(0, 20)

    return Response.json(
      { region, source: 'BBC News', items },
      { headers: { 'Cache-Control': 'public, max-age=300' } },
    )
  } catch {
    return Response.json({ error: 'News is unavailable right now' }, { status: 502 })
  }
}

export const config = { path: '/api/news' }