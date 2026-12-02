import { useEffect, useMemo, useState } from 'react'

const TYPE_DURATION_MS = 1080
const TYPE_START_DELAY_MS = 100

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(media.matches)

    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return reduced
}

/**
 * Reveals the supplied lines one character at a time. The whole intro finishes
 * in 1.18s, and the animation is skipped entirely when motion is reduced.
 */
export function useTypewriter(lines: readonly string[], enabled: boolean) {
  const fullLength = useMemo(
    () => lines.reduce((total, line) => total + line.length, 0),
    [lines],
  )
  const [visibleCount, setVisibleCount] = useState(() =>
    enabled ? 0 : fullLength,
  )

  useEffect(() => {
    if (!enabled) return

    let frame = 0
    let startedAt: number | null = null

    const step = (now: number) => {
      if (startedAt === null) startedAt = now
      const elapsed = now - startedAt - TYPE_START_DELAY_MS
      const progress = Math.min(1, Math.max(0, elapsed / TYPE_DURATION_MS))

      setVisibleCount(Math.round(progress * fullLength))

      if (progress < 1) {
        frame = requestAnimationFrame(step)
      }
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [enabled, fullLength])

  const count = enabled ? visibleCount : fullLength

  return useMemo(
    () =>
      lines.map((line, index) => {
        const lineStart = lines
          .slice(0, index)
          .reduce((total, previousLine) => total + previousLine.length, 0)

        return line.slice(0, Math.max(0, count - lineStart))
      }),
    [count, lines],
  )
}
