import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../netlify/functions/movies.mjs'

const ask = (query = '') =>
  handler(new Request(`http://localhost/api/movies${query}`))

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
})