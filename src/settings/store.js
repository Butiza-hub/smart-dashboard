import { REGIONS, MOVIE_LISTS } from './options.js'

const KEY = 'smart-dashboard-settings'

export const DEFAULTS = {
  unit: 'c',
  clock: '24h',
  newsRegion: 'world',
  moviesList: 'now-playing',
  location: null,
}

const oneOf = (list) => (value) => list.includes(value)

// null means "automatic"; otherwise a place with coordinates and a name.
const isPlace = (value) =>
  value === null ||
  (typeof value === 'object' &&
    Number.isFinite(value.latitude) &&
    Math.abs(value.latitude) <= 90 &&
    Number.isFinite(value.longitude) &&
    Math.abs(value.longitude) <= 180 &&
    typeof value.name === 'string' &&
    value.name.length > 0)

const VALID = {
  unit: oneOf(['c', 'f']),
  clock: oneOf(['24h', '12h']),
  newsRegion: oneOf(REGIONS.map(([key]) => key)),
  moviesList: oneOf(MOVIE_LISTS.map(([key]) => key)),
  location: isPlace,
}

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    const result = { ...DEFAULTS }
    for (const name of Object.keys(DEFAULTS)) {
      if (VALID[name](saved[name])) result[name] = saved[name]
    }
    return result
  } catch {
    return { ...DEFAULTS }
  }
}

let current = read()
const listeners = new Set()

function emit() {
  listeners.forEach((listener) => listener())
}

// Keep several open tabs in step with each other.
window.addEventListener('storage', (event) => {
  if (event.key === KEY || event.key === null) {
    current = read()
    emit()
  }
})

export function getSettings() {
  return current
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setSetting(name, value) {
  if (!Object.hasOwn(VALID, name) || !VALID[name](value)) return
  current = { ...current, [name]: value }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    // Storage is blocked: the setting still applies until the page is closed.
  }
  emit()
}

export function resetSettings() {
  current = { ...DEFAULTS }
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing to remove if storage is blocked.
  }
  emit()
}