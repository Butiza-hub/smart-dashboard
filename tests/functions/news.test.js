import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../netlify/functions/news.mjs'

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
})