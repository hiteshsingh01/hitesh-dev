import { useSyncExternalStore } from 'react'

const query = window.matchMedia('(prefers-reduced-motion: reduce)')

function subscribe(onChange: () => void) {
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** `true` when the user asked the OS to minimise motion. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => query.matches)
}
