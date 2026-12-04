import type { PointerEvent } from 'react'

/** Sets `--mx`/`--my` so `.spotlight` cards can draw a pointer-follow glow. */
export function trackSpotlight(event: PointerEvent<HTMLElement>) {
  const target = event.currentTarget
  const bounds = target.getBoundingClientRect()
  target.style.setProperty('--mx', `${event.clientX - bounds.left}px`)
  target.style.setProperty('--my', `${event.clientY - bounds.top}px`)
}

/** Resolves a relative /public path against Vite's base URL. */
export function assetUrl(url: string) {
  return /^(https?:|mailto:)/.test(url) ? url : `${import.meta.env.BASE_URL}${url.replace(/^\//, '')}`
}
