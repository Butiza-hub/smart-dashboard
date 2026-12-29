import { useState, useEffect } from 'react'
import useSettings from '../settings/useSettings.js'

const FALLBACK = { latitude: -26.2041, longitude: 28.0473, name: 'Johannesburg' }

const CONDITIONS = {
  0: 'Clear sky',
  1: 'Mostly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  56: 'Freezing drizzle',
  57: 'Freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light showers',
  81: 'Showers',
  82: 'Heavy showers',
  85: 'Snow showers',
  86: 'Snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with hail',
}

const round = (value) => (value == null ? null : Math.round(value))

// The visitor's own location is remembered once found,
// so coming back from a searched city is instant.
let ownPlace = null

// Resolves to the device's place, or null if it can't be had.
// Calling this may show the browser's permission prompt.
function askDevice() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          name: 'Your location',
        }),
      () => resolve(null),
      { timeout: 10000 },
    )
  })
}

async function alreadyAllowed() {
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' })
    return status.state === 'granted'
  } catch {
    return false
  }
}

// On page load we only use the location if permission was given before.
async function locate() {
  if (!ownPlace && (await alreadyAllowed())) ownPlace = await askDevice()
  return ownPlace ?? FALLBACK
}

// selected = a place chosen on the Weather page (temporary).
// Without it, the fixed city from Settings is used, or else the device location.
export default function useWeather(selected = null) {
  const { settings } = useSettings()
  const unit = settings.unit === 'f' ? 'fahrenheit' : 'celsius'
  const target = selected ?? settings.location
  const place = target ? `${target.latitude},${target.longitude}` : 'auto'
  const [attempt, setAttempt] = useState(0)
  const key = `${place}|${unit}|${attempt}`
  const [result, setResult] = useState({ key: null, status: 'loading' })

  useEffect(() => {
    let cancelled = false

    async function load(spot) {
      try {
        const url =
          'https://api.open-meteo.com/v1/forecast' +
          `?latitude=${spot.latitude}&longitude=${spot.longitude}` +
          '&current=temperature_2m,apparent_temperature,relative_humidity_2m,' +
          'wind_speed_10m,wind_direction_10m,weather_code' +
          '&hourly=temperature_2m,precipitation_probability' +
          '&daily=weather_code,temperature_2m_max,temperature_2m_min,' +
          'precipitation_probability_max,uv_index_max,sunrise,sunset' +
          `&temperature_unit=${unit}` +
          '&forecast_days=7&timezone=auto'
        const res = await fetch(url)
        if (!res.ok) throw new Error('Weather request failed')
        const data = await res.json()
        if (cancelled) return

        const days = data.daily.time.map((date, i) => ({
          date,
          condition: CONDITIONS[data.daily.weather_code[i]] ?? 'Unknown',
          max: Math.round(data.daily.temperature_2m_max[i]),
          min: Math.round(data.daily.temperature_2m_min[i]),
          chance: round(data.daily.precipitation_probability_max?.[i]),
          uv: round(data.daily.uv_index_max?.[i]),
          sunrise: data.daily.sunrise?.[i] ?? null,
          sunset: data.daily.sunset?.[i] ?? null,
        }))

        // Times are local to the place, as 'YYYY-MM-DDTHH:MM'.
        const hourNow = data.current.time.slice(0, 13)
        const found = data.hourly.time.findIndex((t) => t.slice(0, 13) >= hourNow)
        const from = found === -1 ? 0 : found
        const hours = data.hourly.time.slice(from, from + 24).map((time, i) => ({
          time,
          temperature: Math.round(data.hourly.temperature_2m[from + i]),
          chance: round(data.hourly.precipitation_probability?.[from + i]),
        }))

        setResult({
          key,
          status: 'ready',
          temperature: Math.round(data.current.temperature_2m),
          feelsLike: Math.round(data.current.apparent_temperature),
          humidity: Math.round(data.current.relative_humidity_2m),
          windSpeed: Math.round(data.current.wind_speed_10m),
          windDirection: data.current.wind_direction_10m,
          condition: CONDITIONS[data.current.weather_code] ?? 'Unknown',
          weatherCode: data.current.weather_code,
          utcOffsetSeconds: data.utc_offset_seconds,
          place: spot.name,
          fallback: spot === FALLBACK,
          days,
          hours,
        })
      } catch {
        if (!cancelled) setResult({ key, status: 'error' })
      }
    }

    const getPlace = target ? Promise.resolve(target) : locate()
    getPlace.then((spot) => {
      if (!cancelled) load(spot)
    })

    return () => {
      cancelled = true
    }
  }, [key, target, unit])

  // Called from a button tap. Returns false if the location wasn't given.
  async function requestLocation() {
    const found = await askDevice()
    if (!found) return false
    ownPlace = found
    setAttempt((n) => n + 1)
    return true
  }

  const current = result.key === key ? result : { status: 'loading' }
  return { ...current, requestLocation }
}
