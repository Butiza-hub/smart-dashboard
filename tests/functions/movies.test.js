import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../netlify/functions/movies.mjs'

const ask = (query = '') =>
  handler(new Request(`http://localhost/api/movies${query}`))

const stubTmdb = () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(JSON.stringify({ results: [] })))
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('TMDB_API_KEY', 'test-key')
  return fetchMock
}

const sentParams = (fetchMock) =>
  new URL(fetchMock.mock.calls[0][0]).searchParams

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('movies function', () => {
  it.each(['nonsense', 'constructor', 'toString', '__proto__'])(
    'rejects the unknown list "%s" without calling TMDB',
    async (list) => {
      vi.stubEnv('TMDB_API_KEY', 'test-key')
      const fetchMock = vi.fn()
      vi.stubGlobal('fetch', fetchMock)

      const res = await ask(`?list=${list}`)

      expect(res.status).toBe(400)
      expect(await res.json()).toEqual({ error: 'Unknown list' })
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )

  it('sends a two-letter region to TMDB in capitals', async () => {
    const fetchMock = stubTmdb()

    const res = await ask('?region=za')

    expect(res.status).toBe(200)
    expect(sentParams(fetchMock).get('region')).toBe('ZA')
  })

  it.each(['zaf', 'z', '1a', ''])(
    'leaves out the invalid region "%s"',
    async (region) => {
      const fetchMock = stubTmdb()

      const res = await ask(`?region=${region}`)

      expect(res.status).toBe(200)
      expect(sentParams(fetchMock).has('region')).toBe(false)
    },
  )
})