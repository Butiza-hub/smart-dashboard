import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../netlify/functions/news.mjs'

const rss = (items) =>
  `<?xml version="1.0"?><rss><channel>${items}</channel></rss>`

const item = ({ title = 'Story', link = 'https://example.com/a', image = '' }) =>
  `<item><title>${title}</title><link>${link}</link>` +
  (image ? `<media:thumbnail url="${image}"/>` : '') +
  '</item>'

const ask = (query = '') =>
  handler(new Request(`http://localhost/api/news${query}`))

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('news function', () => {
  it.each(['nonsense', 'constructor', 'toString', '__proto__'])(
    'rejects the unknown region "%s" without calling the feed',
    async (region) => {
      const fetchMock = vi.fn()
      vi.stubGlobal('fetch', fetchMock)

      const res = await ask(`?region=${region}`)

      expect(res.status).toBe(400)
      expect(await res.json()).toEqual({ error: 'Unknown region' })
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )

  it('passes on only stories whose link is https', async () => {
    const xml = rss(
      item({ title: 'Secure', link: 'https://example.com/secure' }) +
        item({ title: 'Plain', link: 'http://example.com/plain' }) +
        item({ title: 'Script', link: 'javascript:alert(1)' }),
    )
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(xml)))

    const res = await ask('?region=world')
    const { items } = await res.json()

    expect(res.status).toBe(200)
    expect(items.map((story) => story.title)).toEqual(['Secure'])
  })
})