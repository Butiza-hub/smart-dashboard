import { useSyncExternalStore } from 'react'
import { getSettings, subscribe, setSetting, resetSettings } from './store.js'

export default function useSettings() {
  const settings = useSyncExternalStore(subscribe, getSettings)
  return { settings, setSetting, resetSettings }
}