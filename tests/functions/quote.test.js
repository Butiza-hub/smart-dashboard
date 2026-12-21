import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../netlify/functions/quote.mjs'

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), { status })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('quote function', () => {
  it('returns the ZenQuotes quote of the day', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse([{ q: 'Stay curious.', a: 'Someone' }]))
    vi.stubGlobal('fetch', fetchMock)

    const res = await handler(new Request('http://localhost/api/quote'))

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      text: 'Stay curious.',
      author: 'Someone',
      source: 'ZenQuotes',
    })
    expect(fetchMock).toHaveBeenCalledWith('https://zenquotes.io/api/today')
  })

  it('responds 502 when the fallback returns no quote text', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse({ quote: '', author: 'Nobody' }))
    vi.stubGlobal('fetch', fetchMock)

    const res = await handler(new Request('http://localhost/api/quote'))

    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({
      error: 'Quotes are unavailable right now',
    })
  })
})