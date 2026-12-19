import { useEffect, useState } from 'react'

export default function FullscreenButton() {
  const supported = Boolean(document.fullscreenEnabled)
  const [active, setActive] = useState(() => Boolean(document.fullscreenElement))

  useEffect(() => {
    const onChange = () => setActive(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)

    // Back in portrait: leave full screen so the address bar returns.
    const portrait = window.matchMedia('(orientation: portrait)')
    const onOrientation = (event) => {
      if (event.matches && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      }
    }
    portrait.addEventListener('change', onOrientation)

    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      portrait.removeEventListener('change', onOrientation)
    }
  }, [])

  if (!supported) return null

  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      // The browser refused; nothing to do.
    }
  }

  const label = active ? 'Exit full screen' : 'Enter full screen'

  return (
    <button
      type="button"
      className="fs-button"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path
          d={
            active
              ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'
              : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'
          }
        />
      </svg>
    </button>
  )
}