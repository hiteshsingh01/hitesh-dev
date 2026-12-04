import { useSyncExternalStore } from 'react'

/**
 * Theme store: light / dark / system, persisted in localStorage.
 *
 * The inline script in index.html applies the stored theme before first paint
 * (no flash of the wrong theme). This module keeps it in sync afterwards and
 * follows OS changes while the preference is `system`.
 */
export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

type ThemeState = { preference: ThemePreference; resolved: ResolvedTheme }

/** Must match the key and colours used by the inline script in index.html. */
const STORAGE_KEY = 'theme'
const THEME_COLORS: Record<ResolvedTheme, string> = {
  dark: '#08090b',
  light: '#f6f7f9',
}

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
const listeners = new Set<() => void>()

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  } catch {
    // Storage can be blocked (privacy mode); fall back to the OS preference.
  }
  return 'system'
}

function resolve(preference: ThemePreference): ResolvedTheme {
  if (preference !== 'system') return preference
  return darkQuery.matches ? 'dark' : 'light'
}

let state: ThemeState = (() => {
  const preference = readPreference()
  return { preference, resolved: resolve(preference) }
})()

function applyToDocument(resolved: ResolvedTheme) {
  const root = document.documentElement
  root.dataset.theme = resolved
  root.style.colorScheme = resolved
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[resolved])
}

function commit(preference: ThemePreference) {
  const resolved = resolve(preference)
  const changed = resolved !== state.resolved
  state = { preference, resolved }
  listeners.forEach((listener) => listener())
  if (!changed) return

  const apply = () => applyToDocument(resolved)
  if (reducedMotionQuery.matches) {
    apply()
    return
  }

  // Cross-fade where supported; otherwise briefly enable colour transitions.
  if (typeof document.startViewTransition === 'function') {
    document.startViewTransition(apply)
    return
  }
  const root = document.documentElement
  root.classList.add('theme-transition')
  apply()
  window.setTimeout(() => root.classList.remove('theme-transition'), 350)
}

export function setTheme(preference: ThemePreference) {
  try {
    localStorage.setItem(STORAGE_KEY, preference)
  } catch {
    // Not persisted, but still applied for this visit.
  }
  commit(preference)
}

darkQuery.addEventListener('change', () => {
  if (state.preference === 'system') commit('system')
})

// Keep multiple open tabs in sync.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) commit(readPreference())
})

applyToDocument(state.resolved)

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTheme() {
  return useSyncExternalStore(subscribe, () => state)
}
