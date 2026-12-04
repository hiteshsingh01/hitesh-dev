import { useEffect } from 'react'

const REVEAL_SELECTOR = '[data-reveal]'

/**
 * Reveals elements as they enter the viewport and hides them again when they
 * leave, so the animation replays on every scroll. The hidden state is only
 * applied when JS is available (see `has-js` in main.tsx), so content stays
 * visible if scripts fail to load.
 */
export function useReveal() {
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR),
    )
    if (elements.length === 0) return

    if (!('IntersectionObserver' in window)) {
      for (const element of elements) element.classList.add('is-revealed')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-revealed', entry.isIntersecting)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    for (const element of elements) observer.observe(element)
    return () => observer.disconnect()
  }, [])
}
